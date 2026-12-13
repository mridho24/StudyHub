import Link from "next/link";
import { Clock, ListChecks, Star, Trophy } from "lucide-react";

import { CategoryIcon } from "@/components/category-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { difficultyLabels } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { QuizRow } from "@/types/database";

const difficultyTone = {
  beginner: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  intermediate: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  advanced: "bg-rose-500/12 text-rose-700 dark:text-rose-400",
} as const;

export function QuizCard({
  quiz,
  questionCount,
  category,
  bestScore,
  attemptCount,
}: {
  quiz: Pick<
    QuizRow,
    | "id"
    | "slug"
    | "title"
    | "description"
    | "difficulty"
    | "timer_seconds"
  >;
  questionCount: number;
  category?: { name: string; icon: string | null; color: string | null };
  bestScore?: number | null;
  attemptCount?: number;
}) {
  return (
    <Link href={`/quiz/${quiz.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col rounded-2xl border-border/70 p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-soft">
        <div className="flex items-start justify-between gap-3">
          <CategoryIcon
            icon={category?.icon}
            color={category?.color}
            className="size-10"
          />
          <Badge
            variant="outline"
            className={cn(
              "rounded-full border-transparent text-[0.7rem]",
              difficultyTone[quiz.difficulty],
            )}
          >
            {difficultyLabels[quiz.difficulty]}
          </Badge>
        </div>

        <h3 className="mt-3 line-clamp-2 font-semibold leading-snug transition-colors group-hover:text-primary">
          {quiz.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
          {quiz.description}
        </p>

        <div className="mt-auto space-y-2.5 pt-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ListChecks className="size-3.5" />
              {questionCount} soal
            </span>
            {quiz.timer_seconds > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" />
                {Math.round(quiz.timer_seconds / 60)} menit
              </span>
            ) : null}
            {category ? <span className="truncate">{category.name}</span> : null}
          </div>

          {typeof bestScore === "number" ? (
            <div className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                <Trophy className="size-3.5" />
                Skor terbaik {bestScore.toFixed(0)}
              </span>
              <span className="text-muted-foreground">
                {attemptCount}x dikerjakan
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="size-3.5" />
              Belum pernah dikerjakan
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
