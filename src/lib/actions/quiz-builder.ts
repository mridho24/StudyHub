"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireProfile } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

export type QuizBuilderState = { error?: string } | undefined;

const optionSchema = z.object({
  id: z.string().min(1).max(4),
  text: z.string().trim().min(1, "Opsi jawaban tidak boleh kosong.").max(300),
});

const questionSchema = z
  .object({
    type: z.enum(["multiple_choice", "true_false", "short_answer"]),
    prompt: z.string().trim().min(5, "Soal minimal 5 karakter.").max(2000),
    options: z.array(optionSchema).max(6).optional().default([]),
    correct_answer: z.record(z.string(), z.unknown()),
    explanation: z.string().trim().max(2000).optional().default(""),
    points: z.coerce.number().int().min(1).max(100).optional().default(1),
  })
  .superRefine((question, ctx) => {
    if (question.type === "multiple_choice") {
      if (question.options.length < 2) {
        ctx.addIssue({
          code: "custom",
          message: "Soal pilihan ganda butuh minimal 2 opsi.",
        });
      }
      const optionId = question.correct_answer.optionId;
      if (
        typeof optionId !== "string" ||
        !question.options.some((option) => option.id === optionId)
      ) {
        ctx.addIssue({
          code: "custom",
          message: "Pilih jawaban benar untuk setiap soal pilihan ganda.",
        });
      }
    }
    if (question.type === "true_false") {
      const value = String(question.correct_answer.value ?? "");
      if (value !== "true" && value !== "false") {
        ctx.addIssue({
          code: "custom",
          message: "Tentukan jawaban benar/salah untuk soal benar-salah.",
        });
      }
    }
    if (question.type === "short_answer") {
      const accepted = question.correct_answer.accepted;
      if (
        !Array.isArray(accepted) ||
        accepted.filter((item) => String(item).trim()).length === 0
      ) {
        ctx.addIssue({
          code: "custom",
          message: "Isi minimal satu jawaban yang diterima untuk soal isian.",
        });
      }
    }
  });

const quizSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(5, "Judul kuis minimal 5 karakter.").max(140),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter.").max(500),
  category_id: z.string().uuid().optional().or(z.literal("")),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  timer_minutes: z.coerce.number().int().min(0).max(180),
  is_published: z.boolean(),
  questions: z
    .string()
    .transform((value, ctx) => {
      try {
        return JSON.parse(value) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Format soal tidak valid." });
        return z.NEVER;
      }
    })
    .pipe(z.array(questionSchema).min(1, "Tambahkan minimal satu soal.")),
});

export async function saveQuizAction(
  _prevState: QuizBuilderState,
  formData: FormData,
): Promise<QuizBuilderState> {
  const profile = await requireProfile();
  if (profile.role !== "mentor" && profile.role !== "admin") {
    return { error: "Hanya mentor atau admin yang dapat membuat kuis." };
  }

  const parsed = quizSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    description: formData.get("description"),
    category_id: formData.get("category_id") ?? "",
    difficulty: formData.get("difficulty"),
    timer_minutes: formData.get("timer_minutes") ?? 0,
    is_published: formData.get("is_published") === "on",
    questions: formData.get("questions") ?? "[]",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data kuis tidak valid." };
  }

  const supabase = await createClient();
  const data = parsed.data;

  const questionPayload = data.questions.map((question, index) => ({
    type: question.type,
    prompt: question.prompt,
    options: (question.options ?? []) as Json,
    correct_answer: question.correct_answer as Json,
    explanation: question.explanation || null,
    points: question.points ?? 1,
    order_index: index + 1,
  }));

  if (data.id) {
    const { data: existing } = await supabase
      .from("quizzes")
      .select("id, slug, author_id")
      .eq("id", data.id)
      .maybeSingle();

    if (!existing) return { error: "Kuis tidak ditemukan." };
    if (existing.author_id !== profile.id && profile.role !== "admin") {
      return { error: "Kamu tidak berhak mengubah kuis ini." };
    }

    const { error } = await supabase
      .from("quizzes")
      .update({
        title: data.title,
        description: data.description,
        category_id: data.category_id || null,
        difficulty: data.difficulty,
        timer_seconds: data.timer_minutes * 60,
        is_published: data.is_published,
      })
      .eq("id", data.id);

    if (error) return { error: "Gagal menyimpan kuis." };

    // Pertahankan id soal lama agar riwayat percobaan tidak ikut terhapus.
    const { data: existingQuestions } = await supabase
      .from("quiz_questions")
      .select("id")
      .eq("quiz_id", data.id)
      .order("order_index", { ascending: true });

    const existingIds = (existingQuestions ?? []).map((question) => question.id);
    const keptIds = existingIds.slice(0, questionPayload.length);

    for (const [index, question] of questionPayload.entries()) {
      const questionId = keptIds[index];
      if (questionId) {
        const { error: updateError } = await supabase
          .from("quiz_questions")
          .update(question)
          .eq("id", questionId);
        if (updateError) return { error: "Gagal menyimpan soal kuis." };
      } else {
        const { error: insertError } = await supabase
          .from("quiz_questions")
          .insert({ ...question, quiz_id: data.id });
        if (insertError) return { error: "Gagal menyimpan soal kuis." };
      }
    }

    const surplusIds = existingIds.slice(questionPayload.length);
    if (surplusIds.length > 0) {
      const { error: deleteError } = await supabase
        .from("quiz_questions")
        .delete()
        .in("id", surplusIds);
      if (deleteError) return { error: "Gagal menyimpan soal kuis." };
    }

    revalidatePath("/quiz");
    revalidatePath(`/quiz/${existing.slug}`);
    redirect(`/quiz/${existing.slug}`);
  }

  let slug = slugify(data.title);
  if (!slug) slug = `kuis-${Date.now()}`;

  const { data: conflict } = await supabase
    .from("quizzes")
    .select("slug")
    .eq("slug", slug)
    .maybeSingle();
  if (conflict) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const { data: quiz, error } = await supabase
    .from("quizzes")
    .insert({
      author_id: profile.id,
      title: data.title,
      slug,
      description: data.description,
      category_id: data.category_id || null,
      difficulty: data.difficulty,
      timer_seconds: data.timer_minutes * 60,
      is_published: data.is_published,
    })
    .select("id, slug")
    .single();

  if (error || !quiz) return { error: "Gagal membuat kuis." };

  const { error: questionsError } = await supabase
    .from("quiz_questions")
    .insert(
      questionPayload.map((question) => ({
        ...question,
        quiz_id: quiz.id,
      })),
    );

  if (questionsError) {
    await supabase.from("quizzes").delete().eq("id", quiz.id);
    return { error: "Gagal menyimpan soal kuis." };
  }

  revalidatePath("/quiz");
  revalidatePath("/dashboard");
  redirect(`/quiz/${quiz.slug}`);
}
