import Link from "next/link";
import { Compass, Search, Users } from "lucide-react";

import { CategoryIcon } from "@/components/category-icon";
import { EmptyState } from "@/components/empty-state";
import { GroupCard } from "@/components/groups/group-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type { CategoryRow } from "@/types/database";

import { CreateGroupDialog } from "./create-group-dialog";

export const metadata = {
  title: "Kelompok belajar",
};

export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; tab?: string }>;
}) {
  const profile = await requireOnboardedProfile();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const categorySlug = params.category ?? "";
  const tab = params.tab === "mine" ? "mine" : "all";

  const supabase = await createClient();

  const [{ data: categories }, { data: memberships }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("group_members")
      .select("group_id, status, role")
      .eq("user_id", profile.id),
  ]);

  const activeMemberships = (memberships ?? []).filter(
    (membership) => membership.status === "active",
  );
  const myGroupIds = new Set(activeMemberships.map((m) => m.group_id));

  const activeCategory = (categories ?? []).find(
    (category) => category.slug === categorySlug,
  );

  let query = supabase.from("study_groups").select("*");

  if (q) {
    query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
  }
  if (activeCategory) {
    query = query.eq("category_id", activeCategory.id);
  }
  if (tab === "mine") {
    if (myGroupIds.size === 0) {
      query = query.eq("id", "00000000-0000-0000-0000-000000000000");
    } else {
      query = query.in("id", [...myGroupIds]);
    }
  }

  const { data: groups } = await query
    .order("member_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(60);

  const categoryById = new Map(
    ((categories ?? []) as CategoryRow[]).map((category) => [category.id, category]),
  );

  function buildHref(overrides: Record<string, string | undefined>) {
    const search = new URLSearchParams();
    const next = { q, category: categorySlug, tab, ...overrides };
    for (const [key, value] of Object.entries(next)) {
      if (value) search.set(key, value);
    }
    const queryString = search.toString();
    return queryString ? `/groups?${queryString}` : "/groups";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Kelompok belajar
          </h1>
          <p className="text-sm text-muted-foreground">
            Belajar bareng lebih seru. Gabung kelompok atau buat sendiri.
          </p>
        </div>
        <CreateGroupDialog
          categories={(categories ?? []).map((category) => ({
            id: category.id,
            name: category.name,
          }))}
          defaultCategoryId={activeCategory?.id}
        />
      </div>

      <Card className="space-y-3 rounded-2xl p-4">
        <form action="/groups" className="flex gap-2">
          <input type="hidden" name="tab" value={tab} />
          {categorySlug ? (
            <input type="hidden" name="category" value={categorySlug} />
          ) : null}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Cari kelompok belajar..."
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary">
            Cari
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildHref({ tab: "all", category: undefined })}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              tab === "all"
                ? "border-primary bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            <Compass className="size-3.5" />
            Semua kelompok
          </Link>
          <Link
            href={buildHref({ tab: "mine" })}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              tab === "mine"
                ? "border-primary bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            <Users className="size-3.5" />
            Kelompok saya · {activeMemberships.length}
          </Link>

          <span className="mx-1 hidden h-5 w-px bg-border sm:block" />

          <Link
            href={buildHref({ category: undefined, tab })}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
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
              href={buildHref({ category: category.slug, tab })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                categorySlug === category.slug
                  ? "border-primary bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              <CategoryIcon
                icon={category.icon}
                color={category.color}
                className="size-5 rounded-md"
              />
              {category.name}
            </Link>
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {groups?.length ?? 0} kelompok
          {q ? ` untuk “${q}”` : ""}
        </p>
        {activeCategory ? (
          <Badge variant="secondary" className="rounded-full">
            {activeCategory.name}
          </Badge>
        ) : null}
      </div>

      {groups && groups.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              joined={myGroupIds.has(group.id)}
              category={
                group.category_id
                  ? categoryById.get(group.category_id)
                  : undefined
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title={
            tab === "mine"
              ? "Belum mengikuti kelompok"
              : "Belum ada kelompok yang cocok"
          }
          description={
            tab === "mine"
              ? "Jelajahi kelompok publik dan gabung, atau buat kelompokmu sendiri."
              : "Coba ubah kata kunci atau filter, atau buat kelompok baru."
          }
          action={
            tab === "mine" ? (
              <ButtonLink variant="outline" href="/groups">
                Jelajahi kelompok
              </ButtonLink>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
