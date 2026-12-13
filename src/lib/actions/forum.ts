"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireProfile } from "@/lib/auth";
import { notifyUser } from "@/lib/notify";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ForumActionState = {
  error?: string;
  message?: string;
} | undefined;

const threadSchema = z.object({
  title: z.string().trim().min(8, "Judul minimal 8 karakter.").max(160),
  body: z.string().trim().min(20, "Tulis pertanyaan minimal 20 karakter.").max(8000),
  category_id: z.string().uuid().optional().or(z.literal("")),
  group_id: z.string().uuid().optional().or(z.literal("")),
});

export async function createThreadAction(
  _prevState: ForumActionState,
  formData: FormData,
): Promise<ForumActionState> {
  const profile = await requireProfile();
  const parsed = threadSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    category_id: formData.get("category_id") ?? "",
    group_id: formData.get("group_id") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createClient();
  const { data: thread, error } = await supabase
    .from("forum_threads")
    .insert({
      author_id: profile.id,
      title: parsed.data.title,
      body: parsed.data.body,
      category_id: parsed.data.category_id || null,
      group_id: parsed.data.group_id || null,
    })
    .select("id")
    .single();

  if (error || !thread) {
    return {
      error: "Gagal membuat diskusi. Pastikan kamu anggota kelompok terkait.",
    };
  }

  const admin = createAdminClient();
  await admin.from("learning_events").insert({
    user_id: profile.id,
    type: "thread_created",
    entity_type: "thread",
    entity_id: thread.id,
    points: 5,
  });

  revalidatePath("/forum");
  redirect(`/forum/${thread.id}`);
}

const answerSchema = z.object({
  body: z.string().trim().min(5, "Jawaban minimal 5 karakter.").max(8000),
});

export async function createAnswerAction(
  threadId: string,
  _prevState: ForumActionState,
  formData: FormData,
): Promise<ForumActionState> {
  const profile = await requireProfile();
  const parsed = answerSchema.safeParse({ body: formData.get("body") });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Jawaban tidak valid." };
  }

  const supabase = await createClient();
  const { data: answer, error } = await supabase
    .from("forum_answers")
    .insert({
      thread_id: threadId,
      author_id: profile.id,
      body: parsed.data.body,
    })
    .select("id")
    .single();

  if (error || !answer) {
    return { error: "Gagal mengirim jawaban. Coba lagi." };
  }

  const admin = createAdminClient();
  await admin.from("learning_events").insert({
    user_id: profile.id,
    type: "answer_posted",
    entity_type: "answer",
    entity_id: answer.id,
    points: 8,
  });

  const { data: thread } = await supabase
    .from("forum_threads")
    .select("id, title, author_id")
    .eq("id", threadId)
    .maybeSingle();

  if (thread && thread.author_id !== profile.id) {
    await notifyUser({
      userId: thread.author_id,
      type: "forum_answer",
      title: "Ada jawaban baru di diskusimu",
      body: `${profile.full_name} menjawab “${thread.title}”.`,
      link: `/forum/${thread.id}`,
    });
  }

  revalidatePath(`/forum/${threadId}`);
  revalidatePath("/forum");
  revalidatePath("/dashboard");
  return { message: "Jawaban terkirim. +8 XP" };
}

export async function toggleAnswerVoteAction(answerId: string, threadId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("forum_answer_votes")
    .select("answer_id")
    .eq("answer_id", answerId)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("forum_answer_votes")
      .delete()
      .eq("answer_id", answerId)
      .eq("user_id", profile.id);
  } else {
    await supabase
      .from("forum_answer_votes")
      .insert({ answer_id: answerId, user_id: profile.id });
  }

  revalidatePath(`/forum/${threadId}`);
  return { voted: !existing };
}

export async function markBestAnswerAction(threadId: string, answerId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { error } = await supabase.rpc("mark_best_answer", {
    p_thread_id: threadId,
    p_answer_id: answerId,
  });

  if (error) {
    return { error: "Gagal menandai jawaban terbaik." };
  }

  const { data: answer } = await supabase
    .from("forum_answers")
    .select("author_id")
    .eq("id", answerId)
    .maybeSingle();

  const { data: thread } = await supabase
    .from("forum_threads")
    .select("title")
    .eq("id", threadId)
    .maybeSingle();

  if (answer?.author_id && answer.author_id !== profile.id) {
    await notifyUser({
      userId: answer.author_id,
      type: "best_answer",
      title: "Jawabanmu ditandai terbaik!",
      body: thread ? `Di diskusi “${thread.title}”. +15 XP` : "+15 XP",
      link: `/forum/${threadId}`,
    });
  }

  revalidatePath(`/forum/${threadId}`);
  revalidatePath("/forum");
  return { message: "Jawaban terbaik ditandai. Penulis mendapat +15 XP." };
}

export async function addCommentAction(
  answerId: string,
  threadId: string,
  formData: FormData,
) {
  const profile = await requireProfile();
  const body = String(formData.get("body") ?? "").trim();

  if (body.length < 2) {
    return { error: "Komentar terlalu pendek." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("forum_comments").insert({
    answer_id: answerId,
    author_id: profile.id,
    body: body.slice(0, 500),
  });

  if (error) return { error: "Gagal menambahkan komentar." };

  revalidatePath(`/forum/${threadId}`);
  return { message: "Komentar ditambahkan." };
}

export async function deleteThreadAction(threadId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: thread } = await supabase
    .from("forum_threads")
    .select("author_id, group_id")
    .eq("id", threadId)
    .maybeSingle();

  if (!thread) return { error: "Diskusi tidak ditemukan." };
  if (thread.author_id !== profile.id && profile.role !== "admin") {
    return { error: "Kamu tidak berhak menghapus diskusi ini." };
  }

  await supabase.from("forum_threads").delete().eq("id", threadId);
  revalidatePath("/forum");
  redirect("/forum");
}
