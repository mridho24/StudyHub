import Link from "next/link";
import {
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  PenLine,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { ThreadCard } from "@/components/forum/thread-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Forum diskusi",
};

const PAGE_SIZE = 10;

export default async function ForumPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    filter?: string;
    group?: string;
    page?: string;
  }>;
}) {
  const profile = await requireOnboardedProfile();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const categorySlug = params.category ?? "";
  const groupSlug = params.group ?? "";
  const filter = ["unsolved", "mine", "answered"].includes(params.filter ?? "")
    ? (params.filter as "unsolved" | "mine" | "answered")
    : "all";
  const page = Math.max(1, Number(params.page ?? "1") || 1);

  const supabase = await createClient();

  const [{ data: categories }, groupLookup] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    groupSlug
      ? supabase
          .from("study_groups")
          .select("id, name, slug")
          .eq("slug", groupSlug)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const activeCategory = (categories ?? []).find(
    (category) => category.slug === categorySlug,
  );
  const activeGroup = groupLookup.data;

  let query = supabase.from("forum_threads").select("*", { count: "exact" });

  if (q) {
    query = query.or(`title.ilike.%${q}%,body.ilike.%${q}%`);
  }
  if (activeCategory) {
    query = query.eq("category_id", activeCategory.id);
  }
  if (activeGroup) {
    query = query.eq("group_id", activeGroup.id);
  }
  if (filter === "unsolved") {
    query = query.eq("is_solved", false);
  }
  if (filter === "answered") {
    query = query.eq("is_solved", true);
  }
  if (filter === "mine") {
    query = query.eq("author_id", profile.id);
  }

  const { data: threads, count } = await query
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const authorIds = [...new Set((threads ?? []).map((thread) => thread.author_id))];
  const groupIds = [
    ...new Set(
      (threads ?? [])
        .map((thread) => thread.group_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const [{ data: authors }, { data: groups }] = await Promise.all([
    authorIds.length > 0
      ? supabase
          .from("profiles")
          .select("id, full_name, username, avatar_url")
          .in("id", authorIds)
      : Promise.resolve({ data: [] }),
    groupIds.length > 0
      ? supabase.from("study_groups").select("id, name, slug").in("id", groupIds)
      : Promise.resolve({ data: [] }),
  ]);

  const authorById = new Map((authors ?? []).map((author) => [author.id, author]));
  const groupById = new Map((groups ?? []).map((group) => [group.id, group]));
  const categoryById = new Map(
    (categories ?? []).map((category) => [category.id, category]),
  );
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  function buildHref(overrides: Record<string, string | undefined>) {
    const search = new URLSearchParams();
    const next = {
      q,
      category: categorySlug,
      group: groupSlug,
      filter,
      ...overrides,
    };
    for (const [key, value] of Object.entries(next)) {
      if (value && value !== "all") search.set(key, value);
    }
    const queryString = search.toString();
    return queryString ? `/forum?${queryString}` : "/forum";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Forum diskusi
          </h1>
          <p className="text-sm text-muted-foreground">
            Tidak ada pertanyaan yang terlalu dasar. Tanya, jawab, dan bantu
            sesama pelajar.
          </p>
        </div>
        <ButtonLink href="/forum/new">
          <PenLine className="size-4" />
          Buat diskusi
        </ButtonLink>
      </div>

      {activeGroup ? (
        <div className="flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
          <p>
            Menampilkan diskusi kelompok{" "}
            <span className="font-semibold">{activeGroup.name}</span>
          </p>
          <Link
            href={buildHref({ group: undefined })}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Hapus filter
          </Link>
        </div>
      ) : null}

      <Card className="space-y-3 rounded-2xl p-4">
        <form action="/forum" className="flex gap-2">
          {filter !== "all" ? (
            <input type="hidden" name="filter" value={filter} />
          ) : null}
          {categorySlug ? (
            <input type="hidden" name="category" value={categorySlug} />
          ) : null}
          {groupSlug ? (
            <input type="hidden" name="group" value={groupSlug} />
          ) : null}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Cari pertanyaan atau topik..."
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary">
            <SlidersHorizontal className="size-4" />
            Cari
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { value: "all", label: "Semua", icon: MessageSquare },
            { value: "unsolved", label: "Belum terjawab", icon: HelpCircle },
            { value: "answered", label: "Terjawab", icon: CheckCircle2 },
            { value: "mine", label: "Diskusi saya", icon: PenLine },
          ].map((item) => (
            <Link
              key={item.value}
              href={buildHref({ filter: item.value, page: undefined })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                filter === item.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              <item.icon className="size-3.5" />
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t pt-3">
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
          {count ?? 0} diskusi{q ? ` untuk “${q}”` : ""}
        </p>
        {activeCategory ? (
          <Badge variant="secondary" className="rounded-full">
            {activeCategory.name}
          </Badge>
        ) : null}
      </div>

      {threads && threads.length > 0 ? (
        <>
          <div className="space-y-3">
            {threads.map((thread) => (
              <ThreadCard
                key={thread.id}
                thread={thread}
                author={authorById.get(thread.author_id)}
                category={
                  thread.category_id
                    ? categoryById.get(thread.category_id) ?? null
                    : null
                }
                group={
                  thread.group_id ? groupById.get(thread.group_id) ?? null : null
                }
              />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                return (
                  <Link
                    key={pageNumber}
                    href={buildHref({ page: String(pageNumber) })}
                    className={cn(
                      "grid size-9 place-items-center rounded-lg border text-sm font-medium transition-colors",
                      pageNumber === page
                        ? "border-primary bg-primary text-primary-foreground"
                        : "hover:bg-muted",
                    )}
                  >
                    {pageNumber}
                  </Link>
                );
              })}
            </div>
          ) : null}
        </>
      ) : (
        <EmptyState
          icon={MessageSquare}
          title="Belum ada diskusi"
          description={
            q
              ? "Coba kata kunci lain atau buat diskusi baru."
              : "Jadilah yang pertama memulai percakapan di forum."
          }
          action={
            <ButtonLink size="sm" href="/forum/new">
              <Plus className="size-4" />
              Buat diskusi
            </ButtonLink>
          }
        />
      )}
    </div>
  );
}
