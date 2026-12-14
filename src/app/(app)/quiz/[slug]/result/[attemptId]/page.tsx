import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";

import { StartQuizButton } from "@/app/(app)/quiz/[slug]/start-quiz-button";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireOnboardedProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type { Json, QuestionType, QuizQuestionRow } from "@/types/database";

export const metadata = {
  title: "Hasil kuis",
};

type OptionItem = { id: string; text: string };

function parseOptions(options: Json): OptionItem[] {
  if (!Array.isArray(options)) return [];
  return options.filter(
    (option): option is OptionItem =>
      typeof option === "object" &&
      option !== null &&
      typeof (option as OptionItem).id === "string" &&
      typeof (option as OptionItem).text === "string",
  );
}

function formatAnswer(
  type: QuestionType,
  value: Json | undefined,
  options: OptionItem[],
): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return "—";
  }
  if (type === "multiple_choice") {
    const optionId = (value as { optionId?: string }).optionId;
    return options.find((option) => option.id === optionId)?.text ?? "—";
  }
  if (type === "true_false") {
    return String((value as { value?: unknown }).value) === "true"
      ? "Benar"
      : "Salah";
  }
  const text = (value as { value?: unknown }).value;
  return typeof text === "string" && text.trim() ? text : "—";
}

function formatCorrectAnswer(
  type: QuestionType,
  correct: Json,
  options: OptionItem[],
): string {
  if (!correct || typeof correct !== "object" || Array.isArray(correct)) {
    return "—";
  }
  if (type === "multiple_choice") {
    const optionId = (correct as { optionId?: string }).optionId;
    return options.find((option) => option.id === optionId)?.text ?? "—";
  }
  if (type === "true_false") {
    return String((correct as { value?: unknown }).value) === "true"
      ? "Benar"
      : "Salah";
  }
  const accepted = (correct as { accepted?: unknown }).accepted;
  if (Array.isArray(accepted)) return accepted.map(String).join(" / ");
  return "—";
}

export default async function QuizResultPage({
  params,
}: {
  params: Promise<{ slug: string; attemptId: string }>;
}) {
  const { slug, attemptId } = await params;
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!quiz) notFound();

  const { data: attempt } = await supabase
    .from("quiz_attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!attempt || attempt.quiz_id !== quiz.id) notFound();
  if (!attempt.submitted_at) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <h1 className="text-xl font-bold">Kuis belum dikirim</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Selesaikan dulu kuis ini untuk melihat hasilnya.
        </p>
        <ButtonLink
          className="mt-4"
          href={`/quiz/${slug}/take?attempt=${attempt.id}`}
        >
          Lanjutkan kuis
        </ButtonLink>
      </div>
    );
  }

  const { data: answers } = await supabase
    .from("quiz_answers")
    .select("question_id, answer, is_correct, points_earned")
    .eq("attempt_id", attempt.id);

  const answerByQuestion = new Map(
    (answers ?? []).map((answer) => [answer.question_id, answer]),
  );

  const questionIds = (answers ?? []).map((answer) => answer.question_id);
  const admin = createAdminClient();
  const { data: questions } = await admin
    .from("quiz_questions")
    .select("*")
    .in("id", questionIds.length > 0 ? questionIds : [""])
    .order("order_index", { ascending: true });

  const score = Number(attempt.score);
  const isPerfect = attempt.total_count > 0 && attempt.correct_count === attempt.total_count;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href={`/quiz/${slug}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke kuis
      </Link>

      <Card className="overflow-hidden rounded-3xl p-0">
        <div
          className={cn(
            "p-6 text-center sm:p-10",
            isPerfect
              ? "bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent"
              : "bg-gradient-to-br from-primary/15 via-primary/5 to-transparent",
          )}
        >
          <p className="text-sm font-medium text-muted-foreground">
            {quiz.title}
          </p>
          <p className="mt-3 text-6xl font-black tracking-tight">
            {score.toFixed(0)}
            <span className="text-2xl font-bold text-muted-foreground">/100</span>
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Badge variant="secondary" className="rounded-full">
              {attempt.correct_count} dari {attempt.total_count} benar
            </Badge>
            <Badge variant="outline" className="rounded-full">
              <Clock className="mr-1 size-3" />
              {Math.floor(attempt.time_spent_seconds / 60)}m{" "}
              {attempt.time_spent_seconds % 60}s
            </Badge>
            <Badge className="rounded-full bg-primary/10 text-primary">
              +{isPerfect ? 45 : 20} XP
            </Badge>
          </div>
          {isPerfect ? (
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              <Sparkles className="size-4" />
              Sempurna! Semua jawaban benar.
            </p>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              {score >= 80
                ? "Kerja bagus! Sedikit lagi sempurna."
                : score >= 60
                  ? "Cukup baik. Pelajari kembali soal yang salah."
                  : "Jangan menyerah. Baca pembahasan lalu coba lagi."}
            </p>
          )}

          <div className="mx-auto mt-5 max-w-sm">
            <Progress value={score} className="h-2" />
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <StartQuizButton
              quizId={quiz.id}
              slug={quiz.slug}
              questionCount={attempt.total_count}
            />
            <ButtonLink variant="outline" href="/quiz">
              <RotateCcw className="size-4" />
              Kuis lain
            </ButtonLink>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        <h2 className="font-bold">Pembahasan</h2>
        {(questions ?? []).map((question: QuizQuestionRow, index) => {
          const answer = answerByQuestion.get(question.id);
          const options = parseOptions(question.options);
          return (
            <Card
              key={question.id}
              className={cn(
                "rounded-2xl p-5",
                answer?.is_correct
                  ? "border-emerald-500/30"
                  : "border-rose-500/30",
              )}
            >
              <div className="flex items-start gap-2">
                {answer?.is_correct ? (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle className="mt-0.5 size-5 shrink-0 text-rose-500" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {index + 1}. {question.prompt}
                  </p>
                  <div className="mt-2 space-y-1 text-sm">
                    <p className="text-muted-foreground">
                      Jawabanmu:{" "}
                      <span
                        className={cn(
                          "font-medium",
                          answer?.is_correct
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400",
                        )}
                      >
                        {formatAnswer(question.type, answer?.answer, options)}
                      </span>
                    </p>
                    {!answer?.is_correct ? (
                      <p className="text-muted-foreground">
                        Jawaban benar:{" "}
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          {formatCorrectAnswer(
                            question.type,
                            question.correct_answer,
                            options,
                          )}
                        </span>
                      </p>
                    ) : null}
                  </div>
                  {question.explanation ? (
                    <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        Pembahasan:{" "}
                      </span>
                      {question.explanation}
                    </div>
                  ) : null}
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {answer?.points_earned ?? 0} poin
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
