import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, PenLine } from "lucide-react";

import {
  QuizBuilder,
  type BuilderOption,
  type BuilderQuestionSeed,
} from "@/components/quiz/quiz-builder";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { QuizQuestionRow } from "@/types/database";

export const metadata = {
  title: "Edit kuis",
};

function parseOptions(value: QuizQuestionRow["options"]): BuilderOption[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (option): option is BuilderOption =>
      typeof option === "object" &&
      option !== null &&
      typeof (option as BuilderOption).id === "string" &&
      typeof (option as BuilderOption).text === "string",
  );
}

function toSeed(question: QuizQuestionRow): BuilderQuestionSeed {
  const options = parseOptions(question.options);
  const correct =
    question.correct_answer &&
    typeof question.correct_answer === "object" &&
    !Array.isArray(question.correct_answer)
      ? (question.correct_answer as Record<string, unknown>)
      : {};

  return {
    type: question.type,
    prompt: question.prompt,
    options,
    correctOptionId:
      typeof correct.optionId === "string"
        ? correct.optionId
        : options[0]?.id,
    correctValue: String(correct.value) === "false" ? "false" : "true",
    accepted: Array.isArray(correct.accepted)
      ? correct.accepted.map(String)
      : [],
    explanation: question.explanation ?? "",
    points: question.points,
  };
}

export default async function EditQuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await requireOnboardedProfile();
  if (profile.role !== "mentor" && profile.role !== "admin") {
    redirect("/quiz");
  }

  const supabase = await createClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!quiz) notFound();
  if (quiz.author_id !== profile.id && profile.role !== "admin") {
    notFound();
  }

  const [{ data: questions }, { data: categories }, { count: attemptCount }] =
    await Promise.all([
      supabase
        .from("quiz_questions")
        .select("*")
        .eq("quiz_id", quiz.id)
        .order("order_index", { ascending: true }),
      supabase
        .from("categories")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("quiz_attempts")
        .select("*", { count: "exact", head: true })
        .eq("quiz_id", quiz.id)
        .not("submitted_at", "is", null),
    ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href={`/quiz/${quiz.slug}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke kuis
      </Link>

      <div className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          <PenLine className="size-6 text-primary" />
          Edit kuis
        </h1>
        <p className="text-sm text-muted-foreground">
          Perbarui informasi dan soal untuk kuis ini.
        </p>
      </div>

      <QuizBuilder
        categories={categories ?? []}
        initial={{
          id: quiz.id,
          title: quiz.title,
          description: quiz.description,
          categoryId: quiz.category_id ?? "",
          difficulty: quiz.difficulty,
          timerMinutes: Math.round(quiz.timer_seconds / 60),
          isPublished: quiz.is_published,
          hasAttempts: (attemptCount ?? 0) > 0,
          questions: (questions ?? []).map(toSeed),
        }}
      />
    </div>
  );
}
