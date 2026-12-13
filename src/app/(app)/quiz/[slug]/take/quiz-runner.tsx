"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Clock, Loader2 } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { submitQuizAction } from "@/lib/actions/quiz";
import { cn } from "@/lib/utils";
import type { Json, PublicQuizQuestion } from "@/types/database";

type OptionItem = { id: string; text: string };

function optionsOf(question: PublicQuizQuestion): OptionItem[] {
  if (!Array.isArray(question.options)) return [];
  return question.options.filter(
    (option): option is OptionItem =>
      typeof option === "object" &&
      option !== null &&
      typeof (option as OptionItem).id === "string" &&
      typeof (option as OptionItem).text === "string",
  );
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function QuizRunner({
  quizTitle,
  attemptId,
  slug,
  questions,
  initialSecondsLeft,
  totalSeconds,
  startedAt,
}: {
  quizTitle: string;
  attemptId: string;
  slug: string;
  questions: PublicQuizQuestion[];
  initialSecondsLeft: number | null;
  totalSeconds: number;
  startedAt: string;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Json>>({});
  const [secondsLeft, setSecondsLeft] = useState(initialSecondsLeft);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittedRef = useRef(false);

  const answeredCount = Object.keys(answers).length;
  const question = questions[index];
  const totalPoints = useMemo(
    () => questions.reduce((sum, item) => sum + item.points, 0),
    [questions],
  );

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError(null);

    const elapsed =
      initialSecondsLeft !== null
        ? Math.max(0, totalSeconds - (secondsLeft ?? 0))
        : Math.max(0, Math.round((Date.now() - Date.parse(startedAt)) / 1000));

    const result = await submitQuizAction(attemptId, slug, answers, elapsed);
    if (result?.error) {
      submittedRef.current = false;
      setSubmitting(false);
      setError(result.error);
    }
  }, [
    answers,
    attemptId,
    initialSecondsLeft,
    secondsLeft,
    slug,
    startedAt,
    totalSeconds,
  ]);

  useEffect(() => {
    if (initialSecondsLeft === null) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((value) =>
        value === null || value <= 0 ? value : value - 1,
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [initialSecondsLeft]);

  useEffect(() => {
    if (secondsLeft !== 0) return;
    // Kirim lewat callback agar tidak memanggil setState langsung di effect.
    const timer = window.setTimeout(() => {
      void handleSubmit();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, handleSubmit]);

  function setAnswer(questionId: string, value: Json) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  }

  if (!question) {
    return (
      <Card className="rounded-2xl p-6 text-sm text-muted-foreground">
        Kuis ini belum memiliki soal.
      </Card>
    );
  }

  const options = optionsOf(question);
  const currentAnswer = answers[question.question_id];
  const isLast = index === questions.length - 1;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Kuis
          </p>
          <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
            {quizTitle}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="rounded-full">
            {answeredCount}/{questions.length} dijawab
          </Badge>
          {secondsLeft !== null ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold tabular-nums",
                secondsLeft <= 30
                  ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  : "bg-primary/10 text-primary",
              )}
            >
              <Clock className="size-4" />
              {formatTime(secondsLeft)}
            </span>
          ) : null}
        </div>
      </div>

      <Progress
        value={((index + 1) / questions.length) * 100}
        className="h-1.5"
      />

      {error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <Card className="rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="rounded-full">
            Soal {index + 1} dari {questions.length}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {question.points} poin
          </span>
        </div>

        <h2 className="mt-4 text-lg font-semibold leading-snug">
          {question.prompt}
        </h2>

        <div className="mt-5 space-y-2.5">
          {question.type === "multiple_choice"
            ? options.map((option) => {
                const selected =
                  typeof currentAnswer === "object" &&
                  currentAnswer !== null &&
                  !Array.isArray(currentAnswer) &&
                  currentAnswer.optionId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() =>
                      setAnswer(question.question_id, { optionId: option.id })
                    }
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors",
                      selected
                        ? "border-primary bg-primary/10 font-medium text-primary"
                        : "hover:bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-lg border text-xs font-bold uppercase",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {option.id}
                    </span>
                    {option.text}
                  </button>
                );
              })
            : null}

          {question.type === "true_false"
            ? [
                { value: true, label: "Benar" },
                { value: false, label: "Salah" },
              ].map((choice) => {
                const selected =
                  typeof currentAnswer === "object" &&
                  currentAnswer !== null &&
                  !Array.isArray(currentAnswer) &&
                  String(currentAnswer.value) === String(choice.value);
                return (
                  <button
                    key={choice.label}
                    type="button"
                    onClick={() =>
                      setAnswer(question.question_id, {
                        value: String(choice.value),
                      })
                    }
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors",
                      selected
                        ? "border-primary bg-primary/10 font-medium text-primary"
                        : "hover:bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-lg border text-xs font-bold",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {choice.value ? "B" : "S"}
                    </span>
                    {choice.label}
                  </button>
                );
              })
            : null}

          {question.type === "short_answer" ? (
            <div className="space-y-2">
              <Input
                value={
                  typeof currentAnswer === "object" &&
                  currentAnswer !== null &&
                  !Array.isArray(currentAnswer)
                    ? String(currentAnswer.value ?? "")
                    : ""
                }
                onChange={(event) =>
                  setAnswer(question.question_id, { value: event.target.value })
                }
                placeholder="Tulis jawaban singkat..."
                className="h-11"
              />
              <p className="text-xs text-muted-foreground">
                Jawaban tidak peka huruf besar/kecil.
              </p>
            </div>
          ) : null}
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="outline"
          disabled={index === 0 || submitting}
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
        >
          <ArrowLeft className="size-4" />
          Sebelumnya
        </Button>

        <div className="flex gap-2">
          {!isLast ? (
            <Button
              onClick={() =>
                setIndex((value) => Math.min(questions.length - 1, value + 1))
              }
              disabled={submitting}
            >
              Berikutnya
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              onClick={() => {
                if (
                  answeredCount < questions.length &&
                  !window.confirm(
                    `Masih ada ${questions.length - answeredCount} soal belum dijawab. Kirim sekarang?`,
                  )
                ) {
                  return;
                }
                void handleSubmit();
              }}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              Kirim jawaban
            </Button>
          )}
        </div>
      </div>

      <Card className="rounded-2xl p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Navigasi soal
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {questions.map((item, itemIndex) => {
            const answered = Boolean(answers[item.question_id]);
            return (
              <button
                key={item.question_id}
                type="button"
                onClick={() => setIndex(itemIndex)}
                className={cn(
                  "grid size-8 place-items-center rounded-lg border text-xs font-semibold transition-colors",
                  itemIndex === index
                    ? "border-primary bg-primary text-primary-foreground"
                    : answered
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted",
                )}
                aria-label={`Soal ${itemIndex + 1}`}
              >
                {itemIndex + 1}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Total {totalPoints} poin. Kuis akan otomatis dikirim saat waktu habis.
        </p>
      </Card>
    </div>
  );
}
