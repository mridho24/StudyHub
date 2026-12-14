import Link from "next/link";
import { BookOpen, PenLine, Search, SlidersHorizontal } from "lucide-react";

import { CategoryIcon } from "@/components/category-icon";
import { EmptyState } from "@/components/empty-state";
import { MaterialCard } from "@/components/materials/material-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Materi",
};

const PAGE_SIZE = 9;

function buildQuery(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `/materials?${query}` : "/materials";
}

export default async function MaterialsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    difficulty?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const profile = await requireOnboardedProfile();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const categorySlug = params.category ?? "";
  const difficulty = params.difficulty ?? "";
  const sort = params.sort ?? "newest";
  const page = Math.max(1, Number(params.page ?? "1") || 1);

  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  const activeCategory = (categories ?? []).find(
    (category) => category.slug === categorySlug,
  );

  let query = supabase
    .from("materials")
    .select("*", { count: "exact" })
    .eq("status", "published");

  if (q) {
    query = query.or(
      `title.ilike.%${q}%,summary.ilike.%${q}%,content.ilike.%${q}%`,
    );
  }
  if (activeCategory) {
    query = query.eq("category_id", activeCategory.id);
  }
  if (difficulty === "beginner" || difficulty === "intermediate" || difficulty === "advanced") {
    query = query.eq("difficulty", difficulty);
  }

  query = query
    .order(sort === "rating" ? "rating_avg" : "published_at", {
      ascending: sort === "oldest",
    })
    .order("created_at", { ascending: sort === "oldest" })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const { data: materials, count } = await query;

  const categoryById = new Map(
    (categories ?? []).map((category) => [category.id, category]),
  );
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  const isMentor = profile.role === "mentor" || profile.role === "admin";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Perpustakaan materi
          </h1>
          <p className="text-sm text-muted-foreground">
            Temukan materi sesuai kategori dan tingkat kesulitanmu.
          </p>
        </div>
        {isMentor ? (
          <div className="flex gap-2">
            <ButtonLink variant="outline" href="/materials/mine">
              <BookOpen className="size-4" />
              Materi saya
            </ButtonLink>
            <ButtonLink href="/materials/new">
              <PenLine className="size-4" />
              Tulis materi
            </ButtonLink>
          </div>
        ) : null}
      </div>

      <Card className="rounded-2xl p-4">
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
          action="/materials"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Cari judul atau isi materi..."
              className="pl-9"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <select
              name="category"
              defaultValue={categorySlug}
              className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-label="Kategori"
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
              className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-label="Tingkat kesulitan"
            >
              <option value="">Semua tingkat</option>
              <option value="beginner">Pemula</option>
              <option value="intermediate">Menengah</option>
              <option value="advanced">Lanjutan</option>
            </select>
            <select
              name="sort"
              defaultValue={sort}
              className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-label="Urutkan"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="rating">Rating tertinggi</option>
            </select>
            <Button type="submit" variant="secondary">
              <SlidersHorizontal className="size-4" />
              Terapkan
            </Button>
          </div>
        </form>

        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          <Link
            href={buildQuery({
              q,
              difficulty,
              sort,
            })}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              !categorySlug
                ? "border-primary bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            Semua
          </Link>
          {(categories ?? []).map((category) => (
            <Link
              key={category.id}
              href={buildQuery({
                q,
                category: category.slug,
                difficulty,
                sort,
              })}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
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
          {count ?? 0} materi ditemukan
          {q ? ` untuk “${q}”` : ""}
        </p>
        {activeCategory ? (
          <Badge variant="secondary" className="rounded-full">
            {activeCategory.name}
          </Badge>
        ) : null}
      </div>

      {materials && materials.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {materials.map((material) => (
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

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                return (
                  <Link
                    key={pageNumber}
                    href={buildQuery({
                      q,
                      category: categorySlug,
                      difficulty,
                      sort,
                      page: String(pageNumber),
                    })}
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
          icon={BookOpen}
          title="Materi tidak ditemukan"
          description="Coba kata kunci lain atau ubah filter kategori dan tingkat kesulitan."
          action={
            <ButtonLink variant="outline" href="/materials">
              Reset filter
            </ButtonLink>
          }
        />
      )}
    </div>
  );
}
