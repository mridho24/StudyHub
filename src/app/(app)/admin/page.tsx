import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Flag,
  MessageSquare,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/lib/auth";
import { formatDate, relativeTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

import { MaterialReviewButtons, ReportActions, RoleSelect } from "./admin-controls";

export const metadata = {
  title: "Panel admin",
};

const reportStatusTone: Record<string, string> = {
  open: "bg-rose-500/12 text-rose-700 dark:text-rose-400",
  reviewing: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  resolved: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  dismissed: "bg-muted text-muted-foreground",
};

const materialStatusTone: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  published: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  rejected: "bg-rose-500/12 text-rose-700 dark:text-rose-400",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const tab = ["users", "materials", "reports"].includes(params.tab ?? "")
    ? (params.tab as "users" | "materials" | "reports")
    : "users";
  const q = params.q?.trim() ?? "";

  const supabase = await createClient();

  const [usersCount, materialsCount, threadsCount, openReportsCount] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*", { count: "exact", head: true }),
      supabase
        .from("materials")
        .select("*", { count: "exact", head: true })
        .eq("status", "published"),
      supabase
        .from("forum_threads")
        .select("*", { count: "exact", head: true }),
      supabase
        .from("reports")
        .select("*", { count: "exact", head: true })
        .eq("status", "open"),
    ]);

  const stats = [
    {
      icon: Users,
      label: "Pengguna",
      value: usersCount.count ?? 0,
      tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
    },
    {
      icon: BookOpen,
      label: "Materi terbit",
      value: materialsCount.count ?? 0,
      tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    },
    {
      icon: MessageSquare,
      label: "Diskusi",
      value: threadsCount.count ?? 0,
      tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
    },
    {
      icon: Flag,
      label: "Laporan terbuka",
      value: openReportsCount.count ?? 0,
      tone: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            <ShieldCheck className="size-7 text-primary" />
            Panel admin
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola pengguna, materi, dan laporan komunitas.
          </p>
        </div>
        <Badge variant="secondary" className="rounded-full">
          Masuk sebagai @{admin.username}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="gap-2 rounded-2xl p-4">
            <span className={cn("grid size-9 place-items-center rounded-xl", stat.tone)}>
              <stat.icon className="size-4.5" />
            </span>
            <p className="text-2xl font-extrabold">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { value: "users", label: "Pengguna", icon: Users },
          { value: "materials", label: "Materi", icon: BookOpen },
          { value: "reports", label: "Laporan", icon: Flag },
        ].map((item) => (
          <Link
            key={item.value}
            href={`/admin?tab=${item.value}`}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              tab === item.value
                ? "border-primary bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            <item.icon className="size-3.5" />
            {item.label}
          </Link>
        ))}
      </div>

      {tab === "users" ? <UsersTab q={q} /> : null}
      {tab === "materials" ? <MaterialsTab /> : null}
      {tab === "reports" ? <ReportsTab /> : null}
    </div>
  );
}

async function UsersTab({ q }: { q: string }) {
  const admin = await requireAdmin();
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (q) {
    query = query.or(`username.ilike.%${q}%,full_name.ilike.%${q}%`);
  }

  const { data: users } = await query;

  return (
    <div className="space-y-4">
      <form action="/admin" className="flex max-w-md gap-2">
        <input type="hidden" name="tab" value="users" />
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Cari nama atau username..."
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="secondary">
          Cari
        </Button>
      </form>

      <Card className="overflow-hidden rounded-2xl p-0">
        <ul className="divide-y">
          {(users ?? []).map((user) => (
            <li
              key={user.id}
              className="flex flex-wrap items-center gap-3 px-4 py-3"
            >
              <UserAvatar
                name={user.full_name}
                src={user.avatar_url}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {user.full_name}
                  {user.id === admin.id ? (
                    <span className="ml-1 text-xs text-primary">(kamu)</span>
                  ) : null}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  @{user.username} · Level {user.level} · {user.xp} XP
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {formatDate(user.created_at)}
              </span>
              <RoleSelect
                userId={user.id}
                role={user.role}
                disabled={user.id === admin.id}
              />
            </li>
          ))}
        </ul>
        {(users ?? []).length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            Pengguna tidak ditemukan.
          </p>
        ) : null}
      </Card>
    </div>
  );
}

async function MaterialsTab() {
  const supabase = await createClient();
  const { data: materials } = await supabase
    .from("materials")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  const authorIds = [
    ...new Set(
      (materials ?? [])
        .map((material) => material.author_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const { data: authors } =
    authorIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", authorIds)
      : { data: [] };
  const authorById = new Map((authors ?? []).map((author) => [author.id, author]));

  const statusLabels: Record<string, string> = {
    draft: "Draft",
    pending: "Menunggu review",
    published: "Terbit",
    rejected: "Ditolak",
  };

  return (
    <Card className="overflow-hidden rounded-2xl p-0">
      <ul className="divide-y">
        {(materials ?? []).map((material) => (
          <li
            key={material.id}
            className="flex flex-wrap items-center gap-3 px-4 py-3"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-full border-transparent text-[0.65rem]",
                    materialStatusTone[material.status],
                  )}
                >
                  {statusLabels[material.status]}
                </Badge>
                {material.is_official ? (
                  <Badge variant="outline" className="rounded-full text-[0.65rem]">
                    Resmi
                  </Badge>
                ) : null}
              </div>
              <Link
                href={`/materials/${material.slug}`}
                className="mt-1 block truncate text-sm font-medium hover:text-primary"
              >
                {material.title}
              </Link>
              <p className="text-xs text-muted-foreground">
                {material.author_id
                  ? authorById.get(material.author_id)?.full_name ?? "Mentor"
                  : "Tim StudyHub"}{" "}
                · {material.view_count} dibaca ·{" "}
                {formatDate(material.created_at)}
              </p>
            </div>
            <MaterialReviewButtons
              materialId={material.id}
              status={material.status}
            />
          </li>
        ))}
      </ul>
      {(materials ?? []).length === 0 ? (
        <p className="p-6 text-center text-sm text-muted-foreground">
          Belum ada materi.
        </p>
      ) : null}
    </Card>
  );
}

async function ReportsTab() {
  const supabase = await createClient();
  const { data: reports } = await supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  const reporterIds = [
    ...new Set(
      (reports ?? [])
        .map((report) => report.reporter_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const { data: reporters } =
    reporterIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name, username")
          .in("id", reporterIds)
      : { data: [] };
  const reporterById = new Map(
    (reporters ?? []).map((reporter) => [reporter.id, reporter]),
  );

  const statusLabels: Record<string, string> = {
    open: "Terbuka",
    reviewing: "Ditinjau",
    resolved: "Selesai",
    dismissed: "Diabaikan",
  };

  return (
    <Card className="overflow-hidden rounded-2xl p-0">
      <ul className="divide-y">
        {(reports ?? []).map((report) => {
          const reporter = reporterById.get(report.reporter_id);
          return (
            <li
              key={report.id}
              className="flex flex-wrap items-start gap-3 px-4 py-3"
            >
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-rose-500/12 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full border-transparent text-[0.65rem]",
                      reportStatusTone[report.status],
                    )}
                  >
                    {statusLabels[report.status]}
                  </Badge>
                  <Badge variant="outline" className="rounded-full text-[0.65rem]">
                    {report.target_type}
                  </Badge>
                </div>
                <p className="mt-1 text-sm font-medium">{report.reason}</p>
                {report.details ? (
                  <p className="text-xs text-muted-foreground">{report.details}</p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  Dilaporkan oleh {reporter?.full_name ?? "Pengguna"} ·{" "}
                  {relativeTime(report.created_at)}
                </p>
              </div>
              {report.status === "open" || report.status === "reviewing" ? (
                <ReportActions reportId={report.id} />
              ) : null}
            </li>
          );
        })}
      </ul>
      {(reports ?? []).length === 0 ? (
        <p className="p-6 text-center text-sm text-muted-foreground">
          Tidak ada laporan. Komunitas aman. 🎉
        </p>
      ) : null}
    </Card>
  );
}
