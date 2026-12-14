import Link from "next/link";
import { ListChecks, Plus, Search, SlidersHorizontal, Trophy } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { QuizCard } from "@/components/quiz/quiz-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type { CategoryRow } from "@/types/database";

export const metadata = {
  title: "Kuis & latihan",
};

export default async function QuizPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; difficulty?: string }>;
}) {
  const profile = await requireOnboardedProfile();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const categorySlug = params.category ?? "";
  const difficulty = params.difficulty ?? "";

  const supabase = await createClient();

  const [{ data: categories }, { data: stats }, { data: attempts }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("quiz_stats").select("quiz_id, question_count"),
      supabase
        .from("quiz_attempts")
        .select("quiz_id, score, submitted_at")
        .eq("user_id", profile.id)
        .not("submitted_at", "is", null),
    ]);

  const activeCategory = (categories ?? []).find(
    (category) => category.slug === categorySlug,
  );

  let query = supabase.from("quizzes").select("*").eq("is_published", true);

  if (q) {
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  }
  if (activeCategory) {
    query = query.eq("category_id", activeCategory.id);
  }
  if (
    difficulty === "beginner" ||
    difficulty === "intermediate" ||
    difficulty === "advanced"
  ) {
    query = query.eq("difficulty", difficulty);
  }

  const { data: quizzes } = await query.order("created_at", {
    ascending: false,
  });

  const questionCountByQuiz = new Map(
    (stats ?? []).map((stat) => [stat.quiz_id, stat.question_count]),
  );
  const attemptsByQuiz = new Map<
    string,
    { best: number; count: number }
  >();
  for (const attempt of attempts ?? []) {
    const current = attemptsByQuiz.get(attempt.quiz_id) ?? {
      best: 0,
      count: 0,
    };
    attemptsByQuiz.set(attempt.quiz_id, {
      best: Math.max(current.best, Number(attempt.score)),
      count: current.count + 1,
    });
  }

  const categoryById = new Map(
    ((categories ?? []) as CategoryRow[]).map((category) => [
      category.id,
      category,
    ]),
  );

  const totalAttempts = attempts?.length ?? 0;
  const averageScore =
    totalAttempts > 0
      ? (attempts ?? []).reduce((sum, attempt) => sum + Number(attempt.score), 0) /
        totalAttempts
      : 0;

  function buildHref(overrides: Record<string, string | undefined>) {
    const search = new URLSearchParams();
    const next = { q, category: categorySlug, difficulty, ...overrides };
    for (const [key, value] of Object.entries(next)) {
      if (value) search.set(key, value);
    }
    const queryString = search.toString();
    return queryString ? `/quiz?${queryString}` : "/quiz";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Kuis & latihan
          </h1>
          <p className="text-sm text-muted-foreground">
            Uji pemahamanmu, lihat pembahasan, dan kumpulkan XP.
          </p>
        </div>
        <div className="flex gap-2">
          {profile.role === "mentor" || profile.role === "admin" ? (
            <ButtonLink href="/quiz/new">
              <Plus className="size-4" />
              Buat kuis
            </ButtonLink>
          ) : null}
          <div className="rounded-xl border bg-card px-3 py-2 text-center">
            <p className="text-lg font-extrabold leading-none">{totalAttempts}</p>
            <p className="text-[0.65rem] text-muted-foreground">kuis selesai</p>
          </div>
          <div className="rounded-xl border bg-card px-3 py-2 text-center">
            <p className="text-lg font-extrabold leading-none">
              {totalAttempts > 0 ? averageScore.toFixed(0) : "—"}
            </p>
            <p className="text-[0.65rem] text-muted-foreground">rata-rata</p>
          </div>
        </div>
      </div>

      <Card className="space-y-3 rounded-2xl p-4">
        <form action="/quiz" className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Cari kuis..."
              className="pl-9"
            />
          </div>
          <select
            name="category"
            defaultValue={categorySlug}
            aria-label="Kategori"
            className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Semua kategori</option>
            {(categories ?? []).map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            name="difficulty"
            defaultValue={difficulty}
            aria-label="Tingkat kesulitan"
            className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Semua tingkat</option>
            <option value="beginner">Pemula</option>
            <option value="intermediate">Menengah</option>
            <option value="advanced">Lanjutan</option>
          </select>
          <Button type="submit" variant="secondary">
            <SlidersHorizontal className="size-4" />
            Terapkan
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={buildHref({ category: undefined })}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              !categorySlug
                ? "border-primary bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            Semua kategori
          </Link>
          {(categories ?? []).map((category) => (
            <Link
              key={category.id}
              href={buildHref({ category: category.slug })}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                categorySlug === category.slug
                  ? "border-primary bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {quizzes?.length ?? 0} kuis tersedia
        </p>
        {activeCategory ? (
          <Badge variant="secondary" className="rounded-full">
            {activeCategory.name}
          </Badge>
        ) : null}
      </div>

      {quizzes && quizzes.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => {
            const summary = attemptsByQuiz.get(quiz.id);
            return (
              <QuizCard
                key={quiz.id}
                quiz={quiz}
                questionCount={questionCountByQuiz.get(quiz.id) ?? 0}
                category={
                  quiz.category_id
                    ? categoryById.get(quiz.category_id)
                    : undefined
                }
                bestScore={summary?.best}
                attemptCount={summary?.count}
              />
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={ListChecks}
          title="Belum ada kuis"
          description="Kuis akan muncul di sini setelah mentor menerbitkannya."
          action={
            q ? (
              <ButtonLink variant="outline" href="/quiz">
                Reset filter
              </ButtonLink>
            ) : undefined
          }
        />
      )}

      {totalAttempts > 0 ? (
        <div className="flex items-center gap-2 rounded-2xl border bg-card p-4 text-sm">
          <Trophy className="size-4 text-amber-500" />
          <span className="text-muted-foreground">
            Kamu sudah mengerjakan {totalAttempts} kuis. Lihat riwayat dan
            pembahasan di halaman{" "}
            <Link href="/progress" className="font-semibold text-primary hover:underline">
              progres belajar
            </Link>
            .
          </span>
        </div>
      ) : null}
    </div>
  );
}
