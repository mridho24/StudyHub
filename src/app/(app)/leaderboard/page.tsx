import Link from "next/link";
import { Crown, Flame, Medal, Trophy } from "lucide-react";

import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireOnboardedProfile } from "@/lib/auth";
import { formatCompact, formatNumber } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Peringkat",
};

const periods = [
  { value: "week", label: "Minggu ini" },
  { value: "month", label: "Bulan ini" },
  { value: "all", label: "Sepanjang waktu" },
] as const;

const podiumTones = [
  "from-amber-400/30 to-amber-500/5 text-amber-600 dark:text-amber-400",
  "from-slate-300/40 to-slate-400/5 text-slate-600 dark:text-slate-300",
  "from-orange-400/30 to-orange-500/5 text-orange-600 dark:text-orange-400",
];

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const profile = await requireOnboardedProfile();
  const params = await searchParams;
  const period = periods.some((item) => item.value === params.period)
    ? (params.period as "week" | "month" | "all")
    : "week";

  const supabase = await createClient();
  const { data: rows } = await supabase.rpc("get_leaderboard", {
    p_period: period,
    p_limit: 100,
  });

  const leaderboard = rows ?? [];
  const topThree = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);
  const me = leaderboard.find((row) => row.user_id === profile.id);

  // Urutan podium: 2 - 1 - 3
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Papan peringkat
        </h1>
        <p className="text-sm text-muted-foreground">
          Kumpulkan XP dari belajar, berdiskusi, dan mengerjakan kuis.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {periods.map((item) => (
          <Link
            key={item.value}
            href={`/leaderboard?period=${item.value}`}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              period === item.value
                ? "border-primary bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {me ? (
        <Card className="flex items-center gap-3 rounded-2xl border-primary/30 bg-primary/[0.04] p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 font-extrabold text-primary">
            #{me.rank_no}
          </span>
          <UserAvatar name={me.full_name} src={me.avatar_url} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">
              {me.full_name}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                (kamu)
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              @{me.username} · Level {me.level}
            </p>
          </div>
          <div className="text-right">
            <p className="font-extrabold text-primary">
              {formatNumber(Number(me.total_points))}
            </p>
            <p className="text-xs text-muted-foreground">poin</p>
          </div>
        </Card>
      ) : null}

      {leaderboard.length > 0 ? (
        <>
          <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
            {podiumOrder.map((row) => {
              if (!row) return <div key="empty" />;
              const rank = Number(row.rank_no);
              const tone = podiumTones[rank - 1] ?? podiumTones[2];
              return (
                <Card
                  key={row.user_id}
                  className={cn(
                    "relative overflow-hidden rounded-2xl bg-gradient-to-b p-4 text-center",
                    tone,
                    rank === 1 ? "pb-7 pt-6" : "pb-5",
                  )}
                >
                  {rank === 1 ? (
                    <Crown className="mx-auto mb-1 size-6" />
                  ) : (
                    <Medal className="mx-auto mb-1 size-5" />
                  )}
                  <div className="relative mx-auto w-fit">
                    <UserAvatar
                      name={row.full_name}
                      src={row.avatar_url}
                      size={rank === 1 ? "lg" : "default"}
                    />
                    <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-background text-[0.65rem] font-bold shadow-soft">
                      {rank}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-sm font-semibold text-foreground">
                    {row.full_name}
                  </p>
                  <p className="truncate text-[0.65rem] text-muted-foreground">
                    @{row.username}
                  </p>
                  <p className="mt-1 text-sm font-extrabold">
                    {formatCompact(Number(row.total_points))} XP
                  </p>
                </Card>
              );
            })}
          </div>

          <Card className="overflow-hidden rounded-2xl p-0">
            <ul className="divide-y">
              {rest.map((row) => {
                const isMe = row.user_id === profile.id;
                return (
                  <li
                    key={row.user_id}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3",
                      isMe && "bg-primary/[0.04]",
                    )}
                  >
                    <span className="w-8 shrink-0 text-center text-sm font-bold text-muted-foreground tabular-nums">
                      #{row.rank_no}
                    </span>
                    <UserAvatar
                      name={row.full_name}
                      src={row.avatar_url}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {row.full_name}
                        {isMe ? (
                          <span className="ml-1 text-xs text-primary">(kamu)</span>
                        ) : null}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        @{row.username} · Level {row.level}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold">
                      <Flame className="size-3.5 text-orange-500" />
                      {formatNumber(Number(row.total_points))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </>
      ) : (
        <Card className="flex flex-col items-center gap-2 rounded-2xl border-dashed bg-muted/30 p-12 text-center">
          <Trophy className="size-8 text-muted-foreground" />
          <p className="font-semibold">Belum ada aktivitas pada periode ini</p>
          <p className="text-sm text-muted-foreground">
            Mulai belajar dan kumpulkan poin pertamamu.
          </p>
          <Link
            href="/materials"
            className="mt-1 text-sm font-semibold text-primary hover:underline"
          >
            Jelajahi materi
          </Link>
        </Card>
      )}

      <p className="text-center text-xs text-muted-foreground">
        Peringkat dihitung dari total poin aktivitas belajar.{" "}
        <Badge variant="outline" className="ml-1 rounded-full text-[0.65rem]">
          Diperbarui otomatis
        </Badge>
      </p>
    </div>
  );
}
