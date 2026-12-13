import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Flame,
  ListChecks,
  MessageSquare,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { MaterialCard } from "@/components/materials/material-card";
import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireOnboardedProfile } from "@/lib/auth";
import {
  formatNumber,
  greeting,
  levelProgress,
  relativeTime,
} from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type { CategoryRow } from "@/types/database";

export const metadata = {
  title: "Dashboard",
};

const dayLabels = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const eventMeta: Record<
  string,
  { label: string; icon: typeof BookOpen; tone: string }
> = {
  material_completed: {
    label: "Menyelesaikan materi",
    icon: BookOpen,
    tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  },
  quiz_completed: {
    label: "Menyelesaikan kuis",
    icon: ListChecks,
    tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  },
  quiz_perfect: {
    label: "Nilai sempurna",
    icon: Star,
    tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  answer_posted: {
    label: "Menjawab diskusi",
    icon: MessageSquare,
    tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
  },
  thread_created: {
    label: "Membuat diskusi",
    icon: MessageSquare,
    tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
  },
  group_joined: {
    label: "Bergabung kelompok",
    icon: Users,
    tone: "bg-teal-500/12 text-teal-600 dark:text-teal-400",
  },
  material_published: {
    label: "Menerbitkan materi",
    icon: Sparkles,
    tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  },
  streak_bonus: {
    label: "Bonus streak",
    icon: Flame,
    tone: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
  },
};

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof BookOpen;
  label: string;
  value: string;
  hint?: string;
  tone: string;
}) {
  return (
    <Card className="gap-2 rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className={cn("grid size-9 place-items-center rounded-xl", tone)}>
          <Icon className="size-4.5" />
        </span>
        {hint ? (
          <span className="text-[0.7rem] font-medium text-muted-foreground">
            {hint}
          </span>
        ) : null}
      </div>
      <p className="text-2xl font-extrabold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </Card>
  );
}

export default async function DashboardPage() {
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);

  const [
    progressResult,
    attemptsResult,
    eventsResult,
    membershipsResult,
    recommendedResult,
    categoriesResult,
    targetsResult,
  ] = await Promise.all([
    supabase
      .from("material_progress")
      .select("material_id, status, last_read_at")
      .eq("user_id", profile.id),
    supabase
      .from("quiz_attempts")
      .select("score, submitted_at")
      .eq("user_id", profile.id),
    supabase
      .from("learning_events")
      .select("id, type, points, entity_type, entity_id, metadata, created_at")
      .eq("user_id", profile.id)
      .gte("created_at", weekStart.toISOString())
      .order("created_at", { ascending: false }),
    supabase
      .from("group_members")
      .select("group_id, role")
      .eq("user_id", profile.id)
      .eq("status", "active"),
    supabase
      .from("materials")
      .select("*")
      .eq("status", "published")
      .order("rating_avg", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("categories")
      .select("id, slug, name, icon, color")
      .order("sort_order", { ascending: true }),
    supabase
      .from("study_targets")
      .select("*")
      .eq("user_id", profile.id)
      .eq("is_active", true)
      .limit(1),
  ]);

  const progress = progressResult.data ?? [];
  const attempts = (attemptsResult.data ?? []).filter((a) => a.submitted_at);
  const events = eventsResult.data ?? [];
  const memberships = membershipsResult.data ?? [];
  const categories = (categoriesResult.data ?? []) as Pick<
    CategoryRow,
    "id" | "slug" | "name" | "icon" | "color"
  >[];
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  const completedCount = progress.filter((p) => p.status === "completed").length;
  const avgScore =
    attempts.length > 0
      ? attempts.reduce((sum, a) => sum + Number(a.score), 0) / attempts.length
      : 0;

  const inProgressIds = progress
    .filter((p) => p.status === "in_progress")
    .slice(0, 2)
    .map((p) => p.material_id);

  const groupIds = memberships.map((m) => m.group_id);

  const [continueResult, groupsResult] = await Promise.all([
    inProgressIds.length > 0
      ? supabase.from("materials").select("*").in("id", inProgressIds)
      : Promise.resolve({ data: [] as never[] }),
    groupIds.length > 0
      ? supabase.from("study_groups").select("*").in("id", groupIds).limit(4)
      : Promise.resolve({ data: [] as never[] }),
  ]);

  const continueMaterials = continueResult.data ?? [];
  const groups = groupsResult.data ?? [];

  // Aktivitas 7 hari
  const days = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    const key = date.toDateString();
    const count = events.filter(
      (event) => new Date(event.created_at).toDateString() === key,
    ).length;
    return { label: dayLabels[date.getDay()], count, isToday: key === now.toDateString() };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.count));

  // Target
  const target = targetsResult.data?.[0] ?? null;
  let targetProgress = 0;
  if (target) {
    const relevant = events.filter((event) => {
      if (target.metric === "materials") return event.type === "material_completed";
      if (target.metric === "quizzes") return event.type === "quiz_completed";
      if (target.metric === "points") return true;
      return false;
    });
    targetProgress =
      target.metric === "points"
        ? relevant.reduce((sum, event) => sum + event.points, 0)
        : relevant.length;
  }

  // Judul entitas untuk aktivitas
  const materialEventIds = events
    .filter((event) => event.entity_type === "material" && event.entity_id)
    .map((event) => event.entity_id as string);
  const quizEventIds = events
    .filter((event) => event.entity_type === "quiz" && event.entity_id)
    .map((event) => event.entity_id as string);

  const [eventMaterialsResult, eventQuizzesResult] = await Promise.all([
    materialEventIds.length > 0
      ? supabase.from("materials").select("id, title").in("id", materialEventIds)
      : Promise.resolve({ data: [] as { id: string; title: string }[] }),
    quizEventIds.length > 0
      ? supabase.from("quizzes").select("id, title").in("id", quizEventIds)
      : Promise.resolve({ data: [] as { id: string; title: string }[] }),
  ]);

  const entityTitles = new Map<string, string>();
  for (const item of eventMaterialsResult.data ?? []) {
    entityTitles.set(item.id, item.title);
  }
  for (const item of eventQuizzesResult.data ?? []) {
    entityTitles.set(item.id, item.title);
  }

  const level = levelProgress(profile.xp);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">
            {greeting()}, selamat datang kembali 👋
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {profile.full_name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            Level {profile.level} · {profile.xp} XP · {profile.streak_days} hari
            beruntun
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/progress" />}>
            <Target className="size-4" />
            Atur target
          </Button>
          <Button render={<Link href="/materials" />}>
            <BookOpen className="size-4" />
            Jelajahi materi
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={BookOpen}
          label="Materi selesai"
          value={formatNumber(completedCount)}
          hint={`${progress.length} dipelajari`}
          tone="bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          icon={ListChecks}
          label="Kuis dikerjakan"
          value={formatNumber(attempts.length)}
          hint="total attempt"
          tone="bg-violet-500/12 text-violet-600 dark:text-violet-400"
        />
        <StatCard
          icon={Star}
          label="Rata-rata nilai"
          value={attempts.length > 0 ? avgScore.toFixed(0) : "—"}
          hint={attempts.length > 0 ? "dari 100" : "belum ada"}
          tone="bg-amber-500/15 text-amber-600 dark:text-amber-400"
        />
        <StatCard
          icon={Flame}
          label="Streak belajar"
          value={`${profile.streak_days} hari`}
          hint={`rekor ${profile.longest_streak}`}
          tone="bg-orange-500/12 text-orange-600 dark:text-orange-400"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Lanjutkan belajar</h2>
              <Link
                href="/materials"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Semua materi <ArrowRight className="size-3.5" />
              </Link>
            </div>
            {continueMaterials.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {continueMaterials.map((material) => (
                  <MaterialCard
                    key={material.id}
                    material={material}
                    category={
                      material.category_id
                        ? categoryById.get(material.category_id)
                        : undefined
                    }
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={BookOpen}
                title="Belum ada materi yang sedang dipelajari"
                description="Pilih materi dari perpustakaan dan mulai tandai progresmu."
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    render={<Link href="/materials" />}
                  >
                    Cari materi
                  </Button>
                }
              />
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-bold">
                <Sparkles className="size-4 text-primary" />
                Rekomendasi untukmu
              </h2>
            </div>
            {recommendedResult.data && recommendedResult.data.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-3">
                {recommendedResult.data.map((material) => (
                  <MaterialCard
                    key={material.id}
                    material={material}
                    category={
                      material.category_id
                        ? categoryById.get(material.category_id)
                        : undefined
                    }
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Sparkles}
                title="Rekomendasi belum tersedia"
                description="Materi akan muncul setelah mentor menerbitkannya."
              />
            )}
          </section>
        </div>

        <div className="space-y-6">
          <Card className="rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Aktivitas 7 hari</h2>
              <Badge variant="secondary" className="rounded-full">
                {events.length} aktivitas
              </Badge>
            </div>
            <div className="mt-5 flex h-28 items-end gap-2">
              {days.map((day, index) => (
                <div
                  key={index}
                  className="flex flex-1 flex-col items-center gap-1.5"
                >
                  <div className="flex h-24 w-full items-end">
                    <div
                      className={cn(
                        "w-full rounded-lg transition-all",
                        day.isToday ? "bg-primary" : "bg-primary/25",
                      )}
                      style={{
                        height: `${Math.max(6, (day.count / maxDay) * 100)}%`,
                      }}
                      title={`${day.count} aktivitas`}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-[0.65rem]",
                      day.isToday
                        ? "font-bold text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-bold">
                <Target className="size-4 text-primary" />
                Target belajar
              </h2>
              <Link
                href="/progress"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Kelola
              </Link>
            </div>
            {target ? (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{target.title}</span>
                  <span className="text-muted-foreground">
                    {Math.min(targetProgress, target.target_value)}/
                    {target.target_value}
                  </span>
                </div>
                <Progress
                  value={Math.min(
                    100,
                    Math.round((targetProgress / target.target_value) * 100),
                  )}
                  className="h-2"
                />
                <p className="text-xs text-muted-foreground">
                  Periode {target.period === "daily" ? "harian" : target.period === "weekly" ? "mingguan" : "bulanan"}
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                <p>Belum ada target aktif. Buat target kecil agar lebih konsisten.</p>
                <Button
                  size="sm"
                  variant="outline"
                  render={<Link href="/progress" />}
                >
                  Buat target
                </Button>
              </div>
            )}
          </Card>

          <Card className="rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Kelompok saya</h2>
              <Link
                href="/groups"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Lihat semua
              </Link>
            </div>
            {groups.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {groups.map((group) => (
                  <li key={group.id}>
                    <Link
                      href={`/groups/${group.slug}`}
                      className="group flex items-center gap-3"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Users className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium group-hover:text-primary">
                          {group.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {group.member_count} anggota ·{" "}
                          {group.visibility === "public" ? "Publik" : "Privat"}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Kamu belum bergabung dengan kelompok.{" "}
                <Link href="/groups" className="text-primary hover:underline">
                  Cari kelompok
                </Link>
              </p>
            )}
          </Card>
        </div>
      </div>

      <Card className="rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Aktivitas terbaru</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            <Trophy className="size-3.5" />
            {profile.xp} XP
          </span>
        </div>
        {events.length > 0 ? (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {events.slice(0, 6).map((event) => {
              const meta = eventMeta[event.type] ?? eventMeta.material_completed;
              const entityTitle = event.entity_id
                ? entityTitles.get(event.entity_id)
                : null;
              return (
                <li key={event.id} className="flex items-start gap-3">
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-xl",
                      meta.tone,
                    )}
                  >
                    <meta.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {meta.label}
                      {entityTitle ? `: ${entityTitle}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {relativeTime(event.created_at)} · +{event.points} XP
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Belum ada aktivitas minggu ini. Mulai dengan membaca satu materi.
          </p>
        )}
      </Card>

      <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
        <UserAvatar name={profile.full_name} src={profile.avatar_url} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            Level {profile.level} menuju level {profile.level + 1}
          </p>
          <Progress value={level.progress} className="mt-1.5 h-1.5" />
        </div>
        <span className="text-xs text-muted-foreground">
          {profile.xp}/{level.nextLevelXp} XP
        </span>
      </div>
    </div>
  );
}
