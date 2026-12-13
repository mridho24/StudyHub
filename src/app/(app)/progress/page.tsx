import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  HeartHandshake,
  ListChecks,
  Puzzle,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireOnboardedProfile } from "@/lib/auth";
import { formatDate, formatNumber, levelProgress } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

import { CreateTargetButton } from "./create-target-button";
import { TargetCard } from "./target-card";

export const metadata = {
  title: "Progres belajar",
};

const badgeIcons = {
  Footprints: Sparkles,
  Puzzle: Puzzle,
  Star: Star,
  Flame: Flame,
  HeartHandshake: HeartHandshake,
  BookOpen: BookOpen,
} as const;

function startOfPeriod(period: "daily" | "weekly" | "monthly") {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  if (period === "weekly") {
    const day = date.getDay();
    const diff = day === 0 ? 6 : day - 1;
    date.setDate(date.getDate() - diff);
  }
  if (period === "monthly") {
    date.setDate(1);
  }
  return date;
}

export default async function ProgressPage() {
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const now = new Date();
  const windowStart = new Date(now);
  windowStart.setHours(0, 0, 0, 0);
  windowStart.setDate(windowStart.getDate() - 29);

  const [eventsResult, progressResult, attemptsResult, targetsResult, badgesResult] =
    await Promise.all([
      supabase
        .from("learning_events")
        .select("id, type, points, created_at")
        .eq("user_id", profile.id)
        .gte("created_at", windowStart.toISOString())
        .order("created_at", { ascending: false }),
      supabase
        .from("material_progress")
        .select("*")
        .eq("user_id", profile.id)
        .order("last_read_at", { ascending: false }),
      supabase
        .from("quiz_attempts")
        .select("*")
        .eq("user_id", profile.id)
        .not("submitted_at", "is", null)
        .order("submitted_at", { ascending: false }),
      supabase
        .from("study_targets")
        .select("*")
        .eq("user_id", profile.id)
        .eq("is_active", true)
        .order("created_at", { ascending: true }),
      supabase
        .from("user_badges")
        .select("badge_id, awarded_at")
        .eq("user_id", profile.id)
        .order("awarded_at", { ascending: false }),
    ]);

  const events = eventsResult.data ?? [];
  const progress = progressResult.data ?? [];
  const attempts = attemptsResult.data ?? [];
  const targets = targetsResult.data ?? [];

  const materialIds = progress.map((item) => item.material_id);
  const { data: materials } =
    materialIds.length > 0
      ? await supabase
          .from("materials")
          .select("id, title, slug, category_id, estimated_minutes")
          .in("id", materialIds)
      : { data: [] };
  const materialById = new Map(
    (materials ?? []).map((material) => [material.id, material]),
  );

  const quizIds = [...new Set(attempts.map((attempt) => attempt.quiz_id))];
  const { data: quizzes } =
    quizIds.length > 0
      ? await supabase
          .from("quizzes")
          .select("id, title, slug")
          .in("id", quizIds)
      : { data: [] };
  const quizById = new Map((quizzes ?? []).map((quiz) => [quiz.id, quiz]));

  const completed = progress.filter((item) => item.status === "completed");
  const inProgress = progress.filter((item) => item.status === "in_progress");
  const averageScore =
    attempts.length > 0
      ? attempts.reduce((sum, attempt) => sum + Number(attempt.score), 0) /
        attempts.length
      : 0;
  const level = levelProgress(profile.xp);

  // Grafik 30 hari
  const days = Array.from({ length: 30 }).map((_, index) => {
    const date = new Date(windowStart);
    date.setDate(windowStart.getDate() + index);
    const key = date.toDateString();
    const dayEvents = events.filter(
      (event) => new Date(event.created_at).toDateString() === key,
    );
    return {
      date,
      label: new Intl.DateTimeFormat("id-ID", { day: "numeric" }).format(date),
      fullLabel: new Intl.DateTimeFormat("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(date),
      count: dayEvents.length,
      xp: dayEvents.reduce((sum, event) => sum + event.points, 0),
    };
  });
  const maxDay = Math.max(1, ...days.map((day) => day.count));

  const totalXpWindow = events.reduce((sum, event) => sum + event.points, 0);
  const activeDays = new Set(
    events.map((event) => new Date(event.created_at).toDateString()),
  ).size;

  const badges = badgesResult.data ?? [];
  const badgeIds = [...new Set(badges.map((entry) => entry.badge_id))];
  const { data: badgeRows } =
    badgeIds.length > 0
      ? await supabase
          .from("badges")
          .select("id, code, name, description, icon, points")
          .in("id", badgeIds)
      : { data: [] };
  const badgeById = new Map((badgeRows ?? []).map((badge) => [badge.id, badge]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Progres belajar
          </h1>
          <p className="text-sm text-muted-foreground">
            Lihat perjalanan belajarmu dalam 30 hari terakhir.
          </p>
        </div>
        <CreateTargetButton />
      </div>

      <Card className="rounded-3xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Level saat ini</p>
            <p className="text-3xl font-black tracking-tight">
              Level {profile.level}
            </p>
            <p className="text-sm text-muted-foreground">
              {formatNumber(profile.xp)} XP · {formatNumber(level.nextLevelXp - profile.xp)} XP
              lagi menuju level {profile.level + 1}
            </p>
          </div>
          <div className="flex gap-4 text-center">
            <div>
              <p className="flex items-center justify-center gap-1 text-xl font-extrabold">
                <Flame className="size-5 text-orange-500" />
                {profile.streak_days}
              </p>
              <p className="text-xs text-muted-foreground">streak</p>
            </div>
            <div>
              <p className="text-xl font-extrabold">{profile.longest_streak}</p>
              <p className="text-xs text-muted-foreground">rekor</p>
            </div>
            <div>
              <p className="text-xl font-extrabold">{activeDays}</p>
              <p className="text-xs text-muted-foreground">hari aktif</p>
            </div>
          </div>
        </div>
        <div className="mt-5 space-y-1.5">
          <Progress value={level.progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{level.currentLevelFloor} XP</span>
            <span>{level.nextLevelXp} XP</span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          {
            icon: BookOpen,
            label: "Materi selesai",
            value: formatNumber(completed.length),
            hint: `${inProgress.length} sedang dipelajari`,
            tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
          },
          {
            icon: ListChecks,
            label: "Kuis selesai",
            value: formatNumber(attempts.length),
            hint: `${formatNumber(totalXpWindow)} XP / 30 hari`,
            tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
          },
          {
            icon: Star,
            label: "Rata-rata nilai",
            value: attempts.length > 0 ? averageScore.toFixed(0) : "—",
            hint: attempts.length > 0 ? "dari 100" : "belum ada kuis",
            tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
          },
          {
            icon: Trophy,
            label: "Badge",
            value: formatNumber(badges.length),
            hint: "pencapaian",
            tone: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
          },
        ].map((stat) => (
          <Card key={stat.label} className="gap-2 rounded-2xl p-4 sm:p-5">
            <span
              className={cn("grid size-9 place-items-center rounded-xl", stat.tone)}
            >
              <stat.icon className="size-4.5" />
            </span>
            <p className="text-2xl font-extrabold tracking-tight">{stat.value}</p>
            <div>
              <p className="text-xs font-medium">{stat.label}</p>
              <p className="text-[0.7rem] text-muted-foreground">{stat.hint}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-bold">
              <TrendingUp className="size-4 text-primary" />
              Aktivitas 30 hari
            </h2>
            <Badge variant="secondary" className="rounded-full">
              {events.length} aktivitas
            </Badge>
          </div>
          <div className="mt-5 flex h-32 items-end gap-1">
            {days.map((day) => (
              <div
                key={day.date.toISOString()}
                className="group relative flex h-full flex-1 flex-col justify-end"
                title={`${day.fullLabel}: ${day.count} aktivitas, ${day.xp} XP`}
              >
                <div
                  className={cn(
                    "w-full rounded-t-sm transition-all",
                    day.count > 0 ? "bg-primary/60" : "bg-muted",
                  )}
                  style={{
                    height: `${Math.max(4, (day.count / maxDay) * 100)}%`,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[0.65rem] text-muted-foreground">
            <span>{days[0]?.label}</span>
            <span>{days[Math.floor(days.length / 2)]?.label}</span>
            <span>Hari ini</span>
          </div>
        </Card>

        <Card className="rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-bold">
              <Target className="size-4 text-primary" />
              Target aktif
            </h2>
            <span className="text-xs text-muted-foreground">
              {targets.length}/5
            </span>
          </div>
          {targets.length > 0 ? (
            <div className="mt-4 space-y-3">
              {targets.map((target) => {
                const periodStart = startOfPeriod(target.period);
                const relevant = events.filter(
                  (event) => new Date(event.created_at) >= periodStart,
                );
                let current = 0;
                if (target.metric === "materials") {
                  current = relevant.filter(
                    (event) => event.type === "material_completed",
                  ).length;
                } else if (target.metric === "quizzes") {
                  current = relevant.filter(
                    (event) => event.type === "quiz_completed",
                  ).length;
                } else {
                  current = relevant.reduce(
                    (sum, event) => sum + event.points,
                    0,
                  );
                }
                return (
                  <TargetCard key={target.id} target={target} current={current} />
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p>Belum ada target aktif.</p>
              <p className="text-xs">
                Buat target harian atau mingguan agar belajar lebih konsisten.
              </p>
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="size-4 text-emerald-500" />
              Materi
            </h2>
            <Link
              href="/materials"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Cari materi
            </Link>
          </div>
          {progress.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {progress.slice(0, 8).map((item) => {
                const material = materialById.get(item.material_id);
                if (!material) return null;
                return (
                  <li key={item.material_id}>
                    <Link
                      href={`/materials/${material.slug}`}
                      className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted/60"
                    >
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-lg",
                          item.status === "completed"
                            ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                        )}
                      >
                        {item.status === "completed" ? (
                          <CheckCircle2 className="size-4" />
                        ) : (
                          <Clock className="size-4" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium group-hover:text-primary">
                          {material.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.status === "completed"
                            ? `Selesai ${item.completed_at ? formatDate(item.completed_at) : ""}`
                            : "Sedang dipelajari"}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Belum ada materi yang dipelajari.
            </p>
          )}
        </Card>

        <Card className="rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-bold">
              <ListChecks className="size-4 text-violet-500" />
              Riwayat kuis
            </h2>
            <Link
              href="/quiz"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Kerjakan kuis
            </Link>
          </div>
          {attempts.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {attempts.slice(0, 8).map((attempt) => {
                const quiz = quizById.get(attempt.quiz_id);
                if (!quiz) return null;
                return (
                  <li key={attempt.id}>
                    <Link
                      href={`/quiz/${quiz.slug}/result/${attempt.id}`}
                      className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted/60"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-500/12 text-xs font-bold text-violet-600 dark:text-violet-400">
                        {Number(attempt.score).toFixed(0)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium group-hover:text-primary">
                          {quiz.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {attempt.correct_count}/{attempt.total_count} benar ·{" "}
                          {attempt.submitted_at
                            ? formatDate(attempt.submitted_at)
                            : ""}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Belum ada kuis yang dikerjakan.
            </p>
          )}
        </Card>
      </div>

      <Card className="rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 font-bold">
            <Award className="size-4 text-amber-500" />
            Badge & pencapaian
          </h2>
          <Badge variant="secondary" className="rounded-full">
            {badges.length} badge
          </Badge>
        </div>
        {badges.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((entry) => {
              const badge = badgeById.get(entry.badge_id);
              if (!badge) return null;
              const Icon =
                (badge.icon && badgeIcons[badge.icon as keyof typeof badgeIcons]) ||
                Trophy;
              return (
                <div
                  key={entry.badge_id}
                  className="flex items-start gap-3 rounded-xl border bg-muted/30 p-3"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{badge.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {badge.description}
                    </p>
                    <p className="mt-0.5 text-[0.65rem] text-muted-foreground">
                      Diraih {formatDate(entry.awarded_at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Belum ada badge. Selesaikan materi dan kuis untuk meraih badge
            pertamamu.
          </p>
        )}
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" render={<Link href="/leaderboard" />}>
          <Trophy className="size-4" />
          Lihat peringkat
        </Button>
        <Button variant="outline" render={<Link href="/notes" />}>
          <BookOpen className="size-4" />
          Catatan saya
        </Button>
      </div>
    </div>
  );
}
