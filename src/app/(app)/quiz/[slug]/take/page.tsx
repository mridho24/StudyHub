import { notFound, redirect } from "next/navigation";

import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

import { QuizRunner } from "./quiz-runner";

export const metadata = {
  title: "Mengerjakan kuis",
};

export default async function TakeQuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ attempt?: string }>;
}) {
  const { slug } = await params;
  const { attempt: attemptId } = await searchParams;
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!quiz) notFound();
  if (!attemptId) redirect(`/quiz/${slug}`);

  const { data: attempt } = await supabase
    .from("quiz_attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!attempt || attempt.quiz_id !== quiz.id) redirect(`/quiz/${slug}`);
  if (attempt.submitted_at) {
    redirect(`/quiz/${slug}/result/${attempt.id}`);
  }

  const { data: questions } = await supabase.rpc("get_quiz_questions", {
    p_quiz_id: quiz.id,
  });

  if (!questions || questions.length === 0) {
    redirect(`/quiz/${slug}`);
  }

  const elapsedSeconds = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(attempt.started_at)) / 1000),
  );
  const secondsLeft =
    quiz.timer_seconds > 0
      ? Math.max(0, quiz.timer_seconds - elapsedSeconds)
      : null;

  return (
    <QuizRunner
      quizTitle={quiz.title}
      attemptId={attempt.id}
      slug={quiz.slug}
      questions={questions}
      initialSecondsLeft={secondsLeft}
      totalSeconds={quiz.timer_seconds}
      startedAt={attempt.started_at}
    />
  );
}
