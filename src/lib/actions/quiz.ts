"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Json } from "@/types/database";

import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function startQuizAction(quizId: string, slug: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("id, is_published, author_id")
    .eq("id", quizId)
    .maybeSingle();

  if (!quiz) redirect("/quiz");
  if (!quiz.is_published && quiz.author_id !== profile.id) {
    redirect("/quiz");
  }

  const { data: attempt, error } = await supabase
    .from("quiz_attempts")
    .insert({ quiz_id: quizId, user_id: profile.id })
    .select("id")
    .single();

  if (error || !attempt) {
    redirect(`/quiz/${slug}?error=Gagal memulai kuis.`);
  }

  redirect(`/quiz/${slug}/take?attempt=${attempt.id}`);
}

export type SubmitQuizState = { error?: string } | undefined;

export async function submitQuizAction(
  attemptId: string,
  slug: string,
  answers: Record<string, Json>,
  timeSpentSeconds: number,
): Promise<SubmitQuizState> {
  await requireProfile();
  const supabase = await createClient();

  const { error } = await supabase.rpc("submit_quiz_attempt", {
    p_attempt_id: attemptId,
    p_answers: answers as Json,
    p_time_spent_seconds: Math.max(0, Math.round(timeSpentSeconds)),
  });

  if (error) {
    return { error: "Gagal mengirim jawaban. Coba lagi." };
  }

  revalidatePath("/quiz");
  revalidatePath("/dashboard");
  revalidatePath("/progress");
  revalidatePath("/leaderboard");
  redirect(`/quiz/${slug}/result/${attemptId}`);
}
