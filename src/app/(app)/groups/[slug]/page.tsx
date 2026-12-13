import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Crown,
  Lock,
  MapPin,
  MessageSquare,
  Users,
} from "lucide-react";

import { CategoryIcon } from "@/components/category-icon";
import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireOnboardedProfile } from "@/lib/auth";
import { formatDate, relativeTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

import { AgendaDialog, PendingMemberActions } from "./group-admin";
import { GroupEditDialog } from "./group-edit-dialog";
import { GroupMembershipButton } from "./group-membership-button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("study_groups")
    .select("name, description")
    .eq("slug", slug)
    .maybeSingle();

  return {
    title: data?.name ?? "Kelompok",
    description: data?.description,
  };
}

const roleLabels = {
  owner: "Pemilik",
  moderator: "Moderator",
  member: "Anggota",
} as const;

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const { data: group } = await supabase
    .from("study_groups")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!group) notFound();

  const isOwner = group.owner_id === profile.id;

  const [
    categoryResult,
    ownerResult,
    membershipResult,
    membersResult,
    agendasResult,
    threadsResult,
    categoriesResult,
  ] = await Promise.all([
    group.category_id
      ? supabase
          .from("categories")
          .select("*")
          .eq("id", group.category_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("profiles")
      .select("id, username, full_name, avatar_url, bio, level")
      .eq("id", group.owner_id)
      .maybeSingle(),
    supabase
      .from("group_members")
      .select("role, status")
      .eq("group_id", group.id)
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("group_members")
      .select("user_id, role, status, joined_at")
      .eq("group_id", group.id)
      .order("joined_at", { ascending: true }),
    supabase
      .from("group_agendas")
      .select("*")
      .eq("group_id", group.id)
      .gte("starts_at", new Date(new Date().getTime() - 60 * 60 * 1000).toISOString())
      .order("starts_at", { ascending: true })
      .limit(5),
    supabase
      .from("forum_threads")
      .select("id, title, body, answer_count, created_at, author_id, is_solved")
      .eq("group_id", group.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("categories")
      .select("id, name")
      .order("sort_order", { ascending: true }),
  ]);

  const category = categoryResult.data;
  const owner = ownerResult.data;
  const membership = membershipResult.data;
  const allMembers = membersResult.data ?? [];
  const activeMembers = allMembers.filter((member) => member.status === "active");
  const pendingMembers = allMembers.filter((member) => member.status === "pending");
  const isMember = membership?.status === "active";
  const isManager =
    isOwner ||
    (isMember &&
      (membership?.role === "owner" || membership?.role === "moderator")) ||
    profile.role === "admin";
  const agendas = agendasResult.data ?? [];
  const threads = threadsResult.data ?? [];

  const memberIds = activeMembers.map((member) => member.user_id);
  const pendingIds = pendingMembers.map((member) => member.user_id);

  const [{ data: memberProfiles }, { data: pendingProfiles }] =
    await Promise.all([
      memberIds.length > 0
        ? supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url, level")
            .in("id", memberIds)
        : Promise.resolve({ data: [] }),
      pendingIds.length > 0
        ? supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url")
            .in("id", pendingIds)
        : Promise.resolve({ data: [] }),
    ]);

  const profileById = new Map(
    (memberProfiles ?? []).map((member) => [member.id, member]),
  );
  const pendingById = new Map(
    (pendingProfiles ?? []).map((member) => [member.id, member]),
  );

  const threadAuthorIds = [...new Set(threads.map((thread) => thread.author_id))];
  const { data: threadAuthors } =
    threadAuthorIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name, avatar_url")
          .in("id", threadAuthorIds)
      : { data: [] };
  const threadAuthorById = new Map(
    (threadAuthors ?? []).map((author) => [author.id, author]),
  );

  const isFull = Boolean(group.max_members && group.member_count >= group.max_members);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-3xl border-border/70 p-0">
        <div className="relative bg-gradient-to-br from-violet-500/20 via-sky-500/10 to-transparent p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <CategoryIcon
                icon={category?.icon}
                color={category?.color}
                className="size-14 rounded-2xl bg-background/80 backdrop-blur"
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {category ? (
                    <Badge variant="secondary" className="rounded-full">
                      {category.name}
                    </Badge>
                  ) : null}
                  <Badge
                    variant="outline"
                    className="gap-1 rounded-full border-transparent bg-background/80"
                  >
                    {group.visibility === "public" ? (
                      <>
                        <Users className="size-3" />
                        Publik
                      </>
                    ) : (
                      <>
                        <Lock className="size-3" />
                        Privat
                      </>
                    )}
                  </Badge>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {group.name}
                </h1>
                <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                  {group.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isManager ? <GroupEditDialog group={group} categories={categoriesResult.data ?? []} /> : null}
              <GroupMembershipButton
                groupId={group.id}
                slug={group.slug}
                membership={
                  membership
                    ? { status: membership.status as "pending" | "active" }
                    : null
                }
                isOwner={isOwner}
                isFull={isFull}
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" />
              {group.member_count}
              {group.max_members ? ` / ${group.max_members}` : ""} anggota
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Dibuat {formatDate(group.created_at)}
            </span>
            {owner ? (
              <span className="inline-flex items-center gap-1.5">
                <Crown className="size-3.5 text-amber-500" />
                Dipimpin {owner.full_name}
              </span>
            ) : null}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card className="rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-bold">
                <CalendarDays className="size-4 text-primary" />
                Agenda belajar
              </h2>
              {isManager ? (
                <AgendaDialog groupId={group.id} slug={group.slug} />
              ) : null}
            </div>

            {agendas.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {agendas.map((agenda) => (
                  <li
                    key={agenda.id}
                    className="flex gap-3 rounded-xl border bg-muted/30 p-3"
                  >
                    <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-background py-1 text-center shadow-soft">
                      <span className="text-[0.65rem] font-semibold uppercase text-primary">
                        {new Intl.DateTimeFormat("id-ID", {
                          month: "short",
                        }).format(new Date(agenda.starts_at))}
                      </span>
                      <span className="text-lg font-extrabold leading-none">
                        {new Date(agenda.starts_at).getDate()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{agenda.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5" />
                          {new Intl.DateTimeFormat("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }).format(new Date(agenda.starts_at))}
                          {" · "}
                          {agenda.duration_minutes} menit
                        </span>
                        {agenda.location ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5" />
                            {agenda.location}
                          </span>
                        ) : null}
                      </div>
                      {agenda.description ? (
                        <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                          {agenda.description}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Belum ada agenda. {isManager ? "Tambahkan sesi belajar pertama." : "Pantau terus, ya!"}
              </p>
            )}
          </Card>

          <Card className="rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-bold">
                <MessageSquare className="size-4 text-primary" />
                Diskusi kelompok
              </h2>
              <Link
                href={`/forum/new?group=${group.slug}`}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Buat diskusi
              </Link>
            </div>

            {threads.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {threads.map((thread) => {
                  const author = threadAuthorById.get(thread.author_id);
                  return (
                    <li key={thread.id}>
                      <Link
                        href={`/forum/${thread.id}`}
                        className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-muted/50"
                      >
                        <UserAvatar
                          name={author?.full_name ?? "Anggota"}
                          src={author?.avatar_url}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium group-hover:text-primary">
                              {thread.title}
                            </p>
                            {thread.is_solved ? (
                              <Badge className="rounded-full bg-emerald-500/15 text-[0.65rem] text-emerald-700 dark:text-emerald-400">
                                Terjawab
                              </Badge>
                            ) : null}
                          </div>
                          <p className="line-clamp-1 text-xs text-muted-foreground">
                            {thread.body}
                          </p>
                          <p className="mt-1 text-[0.7rem] text-muted-foreground">
                            {author?.full_name ?? "Anggota"} ·{" "}
                            {relativeTime(thread.created_at)} · {thread.answer_count}{" "}
                            jawaban
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Belum ada diskusi di kelompok ini. Mulai percakapan pertama!
              </p>
            )}

            {threads.length > 0 ? (
              <Link
                href={`/forum?group=${group.slug}`}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Lihat semua diskusi <ArrowRight className="size-3.5" />
              </Link>
            ) : null}
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="rounded-2xl p-5">
            <h2 className="flex items-center gap-1.5 font-bold">
              <Users className="size-4 text-primary" />
              Anggota · {activeMembers.length}
            </h2>
            <ul className="mt-3 space-y-3">
              {activeMembers.slice(0, 10).map((member) => {
                const memberProfile = profileById.get(member.user_id);
                return (
                  <li key={member.user_id} className="flex items-center gap-2.5">
                    <UserAvatar
                      name={memberProfile?.full_name ?? "Anggota"}
                      src={memberProfile?.avatar_url}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {memberProfile?.full_name ?? "Anggota"}
                        {member.user_id === profile.id ? " (kamu)" : ""}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        @{memberProfile?.username ?? "anggota"} · Level{" "}
                        {memberProfile?.level ?? 1}
                      </p>
                    </div>
                    {member.role !== "member" ? (
                      <Badge
                        variant="outline"
                        className="rounded-full text-[0.65rem]"
                      >
                        {roleLabels[member.role]}
                      </Badge>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {activeMembers.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Belum ada anggota aktif.
              </p>
            ) : null}
          </Card>

          {isManager && pendingMembers.length > 0 ? (
            <Card className="rounded-2xl border-amber-500/30 bg-amber-500/5 p-5">
              <h2 className="font-bold">Permintaan bergabung</h2>
              <ul className="mt-3 space-y-3">
                {pendingMembers.map((member) => {
                  const memberProfile = pendingById.get(member.user_id);
                  return (
                    <li
                      key={member.user_id}
                      className="flex items-center gap-2.5"
                    >
                      <UserAvatar
                        name={memberProfile?.full_name ?? "Pengguna"}
                        src={memberProfile?.avatar_url}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {memberProfile?.full_name ?? "Pengguna"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          @{memberProfile?.username ?? "pengguna"}
                        </p>
                      </div>
                      <PendingMemberActions
                        groupId={group.id}
                        userId={member.user_id}
                        slug={group.slug}
                      />
                    </li>
                  );
                })}
              </ul>
            </Card>
          ) : null}

          {owner ? (
            <Card className="rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Tentang pemilik
              </p>
              <div className="mt-3 flex items-center gap-3">
                <UserAvatar
                  name={owner.full_name}
                  src={owner.avatar_url}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{owner.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    @{owner.username} · Level {owner.level}
                  </p>
                </div>
              </div>
              {owner.bio ? (
                <p className="mt-3 text-sm text-muted-foreground">{owner.bio}</p>
              ) : null}
            </Card>
          ) : null}

          {!isMember && group.visibility === "private" ? (
            <Card className="rounded-2xl p-5">
              <p className="text-sm font-medium">Kelompok privat</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Ajukan permintaan bergabung. Kamu bisa melihat aktivitas
                kelompok setelah disetujui pengelola.
              </p>
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
