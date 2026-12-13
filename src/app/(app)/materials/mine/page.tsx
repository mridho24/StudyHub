import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Eye, PenLine, Plus, Star } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireOnboardedProfile } from "@/lib/auth";
import { difficultyLabels, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

import { DeleteMaterialButton } from "./delete-material-button";

export const metadata = {
  title: "Materi saya",
};

const statusLabel = {
  draft: "Draft",
  pending: "Menunggu review",
  published: "Terbit",
  rejected: "Ditolak",
} as const;

const statusTone = {
  draft: "bg-muted text-muted-foreground",
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  published: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  rejected: "bg-rose-500/12 text-rose-700 dark:text-rose-400",
} as const;

export default async function MyMaterialsPage() {
  const profile = await requireOnboardedProfile();
  if (profile.role !== "mentor" && profile.role !== "admin") {
    redirect("/materials");
  }

  const supabase = await createClient();
  const { data: materials } = await supabase
    .from("materials")
    .select("*")
    .eq("author_id", profile.id)
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Materi saya
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola materi yang kamu tulis untuk para pelajar.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/materials" />}>
            <BookOpen className="size-4" />
            Perpustakaan
          </Button>
          <Button render={<Link href="/materials/new" />}>
            <Plus className="size-4" />
            Tulis materi
          </Button>
        </div>
      </div>

      {materials && materials.length > 0 ? (
        <div className="space-y-3">
          {materials.map((material) => (
            <Card
              key={material.id}
              className="flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={`rounded-full border-transparent ${statusTone[material.status]}`}
                  >
                    {statusLabel[material.status]}
                  </Badge>
                  <Badge variant="outline" className="rounded-full">
                    {difficultyLabels[material.difficulty]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {material.estimated_minutes} menit
                  </span>
                </div>
                <Link
                  href={`/materials/${material.slug}`}
                  className="block truncate font-semibold hover:text-primary"
                >
                  {material.title}
                </Link>
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="size-3.5" />
                    {material.view_count} dibaca
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="size-3.5" />
                    {Number(material.rating_avg).toFixed(1)} (
                    {material.rating_count})
                  </span>
                  <span>
                    Diperbarui {formatDate(material.updated_at)}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  render={<Link href={`/materials/${material.slug}/edit`} />}
                >
                  <PenLine className="size-4" />
                  Edit
                </Button>
                <DeleteMaterialButton
                  materialId={material.id}
                  slug={material.slug}
                />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={PenLine}
          title="Belum ada materi"
          description="Tulis materi pertamamu dan bantu pelajar lain memahami topik baru."
          action={
            <Button size="sm" render={<Link href="/materials/new" />}>
              <Plus className="size-4" />
              Tulis materi
            </Button>
          }
        />
      )}
    </div>
  );
}
