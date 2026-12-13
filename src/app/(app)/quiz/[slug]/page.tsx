import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ListChecks,
  PenLine,
  RotateCcw,
  Trophy,
} from "lucide-react";

import { CategoryIcon } from "@/components/category-icon";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireOnboardedProfile } from "@/lib/auth";
import { difficultyLabels, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

import { StartQuizButton } from "./start-quiz-button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("quizzes")
    .select("title, description")
    .eq("slug", slug)
    .maybeSingle();

  return {
    title: data?.title ?? "Kuis",
    description: data?.description,
  };
}

export default async function QuizDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;
  const { error } = await searchParams;
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!quiz) notFound();
  if (!quiz.is_published && quiz.author_id !== profile.id && profile.role !== "admin") {
    notFound();
  }

  const [categoryResult, authorResult, statsResult, attemptsResult] =
    await Promise.all([
      quiz.category_id
        ? supabase
            .from("categories")
            .select("*")
            .eq("id", quiz.category_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      quiz.author_id
        ? supabase
            .from("profiles")
            .select("id, full_name, username, avatar_url")
            .eq("id", quiz.author_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      supabase
        .from("quiz_stats")
        .select("question_count")
        .eq("quiz_id", quiz.id)
        .maybeSingle(),
      supabase
        .from("quiz_attempts")
        .select("id, score, correct_count, total_count, submitted_at, started_at")
        .eq("quiz_id", quiz.id)
        .eq("user_id", profile.id)
        .not("submitted_at", "is", null)
        .order("submitted_at", { ascending: false })
        .limit(5),
    ]);

  const category = categoryResult.data;
  const author = authorResult.data;
  const questionCount = statsResult.data?.question_count ?? 0;
  const attempts = attemptsResult.data ?? [];
  const bestScore =
    attempts.length > 0
      ? Math.max(...attempts.map((attempt) => Number(attempt.score)))
      : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/quiz"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke daftar kuis
      </Link>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <Card className="overflow-hidden rounded-3xl p-0">
        <div className="bg-gradient-to-br from-amber-500/20 via-amber-500/5 to-transparent p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <CategoryIcon
              icon={category?.icon}
              color={category?.color}
              className="size-14 rounded-2xl bg-background/80"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="rounded-full">
                  {difficultyLabels[quiz.difficulty]}
                </Badge>
                {category ? (
                  <Badge variant="outline" className="rounded-full">
                    {category.name}
                  </Badge>
                ) : null}
                {!quiz.is_published ? (
                  <Badge
                    variant="outline"
                    className="rounded-full text-amber-600 dark:text-amber-400"
                  >
                    Draft
                  </Badge>
                ) : null}
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {quiz.title}
              </h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                {quiz.description}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ListChecks className="size-4" />
              {questionCount} soal
            </span>
            {quiz.timer_seconds > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" />
                {Math.round(quiz.timer_seconds / 60)} menit
              </span>
            ) : (
              <span>Tanpa batas waktu</span>
            )}
            {author ? <span>Dibuat oleh {author.full_name}</span> : null}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="space-y-1">
            <p className="text-sm font-semibold">Siap mencoba?</p>
            <p className="text-sm text-muted-foreground">
              Jawab semua soal, lalu lihat skor dan pembahasannya.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {quiz.author_id === profile.id || profile.role === "admin" ? (
              <Button
                variant="outline"
                render={<Link href={`/quiz/${quiz.slug}/edit`} />}
              >
                <PenLine className="size-4" />
                Edit kuis
              </Button>
            ) : null}
            <StartQuizButton
              quizId={quiz.id}
              slug={quiz.slug}
              questionCount={questionCount}
            />
          </div>
        </div>
      </Card>

      {bestScore !== null ? (
        <Card className="rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-bold">
              <Trophy className="size-4 text-amber-500" />
              Performamu
            </h2>
            <Badge variant="secondary" className="rounded-full">
              Terbaik {bestScore.toFixed(0)}
            </Badge>
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Skor terbaik</span>
              <span>{bestScore.toFixed(0)} / 100</span>
            </div>
            <Progress value={bestScore} className="h-2" />
          </div>

          <ul className="mt-4 divide-y text-sm">
            {attempts.map((attempt) => (
              <li
                key={attempt.id}
                className="flex items-center justify-between py-2.5"
              >
                <div>
                  <p className="font-medium">
                    Skor {Number(attempt.score).toFixed(0)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {attempt.correct_count}/{attempt.total_count} benar ·{" "}
                    {formatDate(attempt.submitted_at ?? attempt.started_at, true)}
                  </p>
                </div>
                <Link
                  href={`/quiz/${quiz.slug}/result/${attempt.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <RotateCcw className="size-3.5" />
                  Lihat hasil
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
