"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  saveMaterialAction,
  type MaterialActionState,
} from "@/lib/actions/materials";
import type { CategoryRow, MaterialRow } from "@/types/database";

export function MaterialForm({
  categories,
  material,
}: {
  categories: Pick<CategoryRow, "id" | "name">[];
  material?: Pick<
    MaterialRow,
    | "id"
    | "title"
    | "summary"
    | "content"
    | "category_id"
    | "difficulty"
    | "estimated_minutes"
    | "thumbnail_url"
    | "tags"
    | "status"
  >;
}) {
  const [state, formAction, pending] = useActionState<
    MaterialActionState,
    FormData
  >(saveMaterialAction, undefined);

  return (
    <form action={formAction} className="space-y-5">
      {material ? <input type="hidden" name="id" value={material.id} /> : null}

      {state?.error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="title">Judul materi</Label>
        <Input
          id="title"
          name="title"
          defaultValue={material?.title}
          placeholder="Contoh: Dasar HTML untuk Pemula"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">Ringkasan singkat</Label>
        <Textarea
          id="summary"
          name="summary"
          rows={2}
          maxLength={300}
          defaultValue={material?.summary}
          placeholder="Satu atau dua kalimat tentang isi materi."
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category_id">Kategori</Label>
          <select
            id="category_id"
            name="category_id"
            defaultValue={material?.category_id ?? ""}
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Tanpa kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="difficulty">Tingkat kesulitan</Label>
          <select
            id="difficulty"
            name="difficulty"
            defaultValue={material?.difficulty ?? "beginner"}
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="beginner">Pemula</option>
            <option value="intermediate">Menengah</option>
            <option value="advanced">Lanjutan</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="estimated_minutes">Estimasi waktu (menit)</Label>
          <Input
            id="estimated_minutes"
            name="estimated_minutes"
            type="number"
            min={1}
            max={600}
            defaultValue={material?.estimated_minutes ?? 15}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            defaultValue={material?.status === "draft" ? "draft" : "published"}
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="published">Terbitkan</option>
            <option value="draft">Simpan sebagai draft</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="thumbnail_url">URL thumbnail (opsional)</Label>
          <Input
            id="thumbnail_url"
            name="thumbnail_url"
            type="url"
            defaultValue={material?.thumbnail_url ?? ""}
            placeholder="https://..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">Tag (pisahkan dengan koma)</Label>
          <Input
            id="tags"
            name="tags"
            defaultValue={material?.tags.join(", ")}
            placeholder="html, web, pemula"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Isi materi (Markdown)</Label>
        <Textarea
          id="content"
          name="content"
          rows={18}
          defaultValue={material?.content}
          placeholder={"# Judul\n\nTulis materi di sini. Kamu bisa memakai **bold**, daftar, dan blok kode."}
          className="min-h-72 font-mono text-[0.85rem] leading-6"
          required
        />
        <p className="text-xs text-muted-foreground">
          Mendukung Markdown: heading, daftar, tabel, dan blok kode.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {material ? "Simpan perubahan" : "Terbitkan materi"}
        </Button>
      </div>
    </form>
  );
}
