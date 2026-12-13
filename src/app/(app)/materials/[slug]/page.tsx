import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Eye,
  GraduationCap,
  PenLine,
  Star,
} from "lucide-react";

import { CategoryIcon } from "@/components/category-icon";
import { MaterialCard } from "@/components/materials/material-card";
import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireOnboardedProfile } from "@/lib/auth";
import {
  difficultyLabels,
  formatDate,
  formatNumber,
  relativeTime,
} from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

import { MaterialActions } from "./material-actions";
import { RatingForm } from "./rating-form";
import { ViewTracker } from "./view-tracker";

const difficultyTone = {
  beginner: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  intermediate: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  advanced: "bg-rose-500/12 text-rose-700 dark:text-rose-400",
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("materials")
    .select("title, summary")
    .eq("slug", slug)
    .maybeSingle();

  return {
    title: data?.title ?? "Materi",
    description: data?.summary,
  };
}

export default async function MaterialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const { data: material } = await supabase
    .from("materials")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!material) notFound();

  const [
    categoryResult,
    authorResult,
    progressResult,
    bookmarkResult,
    ownRatingResult,
    ratingsResult,
    relatedResult,
  ] = await Promise.all([
    material.category_id
      ? supabase
          .from("categories")
          .select("*")
          .eq("id", material.category_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    material.author_id
      ? supabase
          .from("profiles")
          .select("id, username, full_name, avatar_url, bio, role")
          .eq("id", material.author_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("material_progress")
      .select("status")
      .eq("user_id", profile.id)
      .eq("material_id", material.id)
      .maybeSingle(),
    supabase
      .from("material_bookmarks")
      .select("material_id")
      .eq("user_id", profile.id)
      .eq("material_id", material.id)
      .maybeSingle(),
    supabase
      .from("material_ratings")
      .select("rating, comment")
      .eq("user_id", profile.id)
      .eq("material_id", material.id)
      .maybeSingle(),
    supabase
      .from("material_ratings")
      .select("user_id, rating, comment, created_at")
      .eq("material_id", material.id)
      .not("comment", "is", null)
      .order("created_at", { ascending: false })
      .limit(5),
    material.category_id
      ? supabase
          .from("materials")
          .select("*")
          .eq("status", "published")
          .eq("category_id", material.category_id)
          .neq("id", material.id)
          .limit(3)
      : supabase
          .from("materials")
          .select("*")
          .eq("status", "published")
          .neq("id", material.id)
          .limit(3),
  ]);

  const category = categoryResult.data;
  const author = authorResult.data;
  const ratings = ratingsResult.data ?? [];

  const ratingUserIds = [...new Set(ratings.map((rating) => rating.user_id))];
  const { data: ratingUsers } =
    ratingUserIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name, avatar_url")
          .in("id", ratingUserIds)
      : { data: [] };
  const ratingUserById = new Map(
    (ratingUsers ?? []).map((user) => [user.id, user]),
  );

  const canEdit = material.author_id === profile.id || profile.role === "admin";
  const isCompleted = progressResult.data?.status === "completed";

  return (
    <div className="space-y-6">
      <ViewTracker materialId={material.id} />

      <Link
        href="/materials"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke perpustakaan
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card className="rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {category ? (
                <Badge
                  variant="secondary"
                  className="gap-1.5 rounded-full py-1"
                >
                  <CategoryIcon
                    icon={category.icon}
                    color={category.color}
                    className="size-4 rounded"
                  />
                  {category.name}
                </Badge>
              ) : null}
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full border-transparent",
                  difficultyTone[material.difficulty],
                )}
              >
                {difficultyLabels[material.difficulty]}
              </Badge>
              {material.is_official ? (
                <Badge
                  variant="outline"
                  className="rounded-full border-primary/30 text-primary"
                >
                  Materi resmi
                </Badge>
              ) : null}
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-balance sm:text-3xl">
              {material.title}
            </h1>
            <p className="mt-2 text-muted-foreground">{material.summary}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                {author ? (
                  <UserAvatar
                    name={author.full_name}
                    src={author.avatar_url}
                    size="sm"
                  />
                ) : (
                  <span className="grid size-6 place-items-center rounded-full bg-primary/10 text-primary">
                    <GraduationCap className="size-3.5" />
                  </span>
                )}
                {author?.full_name ?? "Tim StudyHub"}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-4" />
                {material.estimated_minutes} menit
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="size-4" />
                {formatNumber(material.view_count)} kali dibaca
              </span>
              {material.rating_count > 0 ? (
                <span className="flex items-center gap-1.5">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  {Number(material.rating_avg).toFixed(1)} (
                  {material.rating_count} penilaian)
                </span>
              ) : null}
              <span>{formatDate(material.published_at ?? material.created_at)}</span>
            </div>

            <div className="mt-5 border-t pt-5">
              <MaterialActions
                materialId={material.id}
                slug={material.slug}
                initialBookmarked={Boolean(bookmarkResult.data)}
                initialCompleted={isCompleted}
              />
            </div>
          </Card>

          <Card className="rounded-3xl p-6 sm:p-8">
            <div className="markdown">
              <Markdown remarkPlugins={[remarkGfm]}>{material.content}</Markdown>
            </div>
          </Card>

          <Card className="rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <h2 className="font-bold">Penilaian & komentar</h2>
              {material.rating_count > 0 ? (
                <Badge variant="secondary" className="rounded-full">
                  {Number(material.rating_avg).toFixed(1)} / 5
                </Badge>
              ) : null}
            </div>

            <div className="mt-4 border-b pb-6">
              <RatingForm
                materialId={material.id}
                initialRating={ownRatingResult.data?.rating ?? 0}
                initialComment={ownRatingResult.data?.comment ?? ""}
              />
            </div>

            {ratings.length > 0 ? (
              <ul className="mt-5 space-y-4">
                {ratings.map((rating) => {
                  const user = ratingUserById.get(rating.user_id);
                  return (
                    <li key={rating.user_id} className="flex gap-3">
                      <UserAvatar
                        name={user?.full_name ?? "Pengguna"}
                        src={user?.avatar_url}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold">
                            {user?.full_name ?? "Pengguna"}
                          </span>
                          <span className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, index) => (
                              <Star
                                key={index}
                                className={cn(
                                  "size-3",
                                  index < rating.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground/30",
                                )}
                              />
                            ))}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {relativeTime(rating.created_at)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {rating.comment}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Belum ada komentar. Jadi yang pertama berbagi pendapat!
              </p>
            )}
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card className="rounded-2xl p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Tentang penulis
            </p>
            <div className="mt-3 flex items-center gap-3">
              {author ? (
                <UserAvatar
                  name={author.full_name}
                  src={author.avatar_url}
                  size="lg"
                />
              ) : (
                <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
                  <GraduationCap className="size-5" />
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {author?.full_name ?? "Tim StudyHub"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {author ? `@${author.username}` : "Konten resmi platform"}
                </p>
              </div>
            </div>
            {author?.bio ? (
              <p className="mt-3 text-sm text-muted-foreground">{author.bio}</p>
            ) : null}
            {canEdit ? (
              <Button
                variant="outline"
                className="mt-4 w-full"
                render={<Link href={`/materials/${material.slug}/edit`} />}
              >
                <PenLine className="size-4" />
                Edit materi
              </Button>
            ) : null}
          </Card>

          <Card className="rounded-2xl p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Status belajarmu
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span
                className={cn(
                  "size-2 rounded-full",
                  isCompleted ? "bg-emerald-500" : "bg-amber-500",
                )}
              />
              <p className="text-sm font-medium">
                {isCompleted ? "Sudah selesai" : "Sedang dipelajari"}
              </p>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {isCompleted
                ? "Materi ini sudah masuk ke progres belajarmu."
                : "Tandai selesai setelah kamu memahami isinya."}
            </p>
            {material.tags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {material.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="rounded-full text-[0.7rem] font-normal"
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </Card>

          <div className="space-y-3">
            <div className="flex items-center gap-1.5">
              <BookOpen className="size-4 text-primary" />
              <h2 className="font-bold">Materi terkait</h2>
            </div>
            {relatedResult.data && relatedResult.data.length > 0 ? (
              <div className="space-y-3">
                {relatedResult.data.map((item) => (
                  <MaterialCard
                    key={item.id}
                    material={item}
                    category={category ?? undefined}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Belum ada materi terkait.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
