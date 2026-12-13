"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, Send } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createThreadAction,
  type ForumActionState,
} from "@/lib/actions/forum";

export function NewThreadForm({
  categories,
  groups,
  defaultCategoryId,
  defaultGroupId,
}: {
  categories: { id: string; name: string }[];
  groups: { id: string; name: string }[];
  defaultCategoryId?: string;
  defaultGroupId?: string;
}) {
  const [state, formAction, pending] = useActionState<
    ForumActionState,
    FormData
  >(createThreadAction, undefined);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="title">Judul pertanyaan</Label>
        <Input
          id="title"
          name="title"
          placeholder="Contoh: Kenapa hasil loop for saya selalu sama?"
          maxLength={160}
          required
        />
        <p className="text-xs text-muted-foreground">
          Tulis judul yang spesifik agar mudah ditemukan dan dijawab.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category_id">Kategori</Label>
          <select
            id="category_id"
            name="category_id"
            defaultValue={defaultCategoryId ?? ""}
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Umum / tanpa kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="group_id">Kelompok (opsional)</Label>
          <select
            id="group_id"
            name="group_id"
            defaultValue={defaultGroupId ?? ""}
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Forum publik</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="body">Detail pertanyaan</Label>
        <Textarea
          id="body"
          name="body"
          rows={10}
          maxLength={8000}
          placeholder="Ceritakan apa yang sudah kamu coba, apa yang terjadi, dan apa yang kamu harapkan. Sertakan kode atau error jika perlu."
          required
        />
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Publikasikan diskusi
        </Button>
        <p className="text-xs text-muted-foreground">
          Dapatkan +5 XP saat diskusi dipublikasikan.
        </p>
      </div>
    </form>
  );
}
