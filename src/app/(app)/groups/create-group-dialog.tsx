"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Loader2, Plus } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createGroupAction,
  type GroupActionState,
} from "@/lib/actions/groups";
import type { CategoryRow } from "@/types/database";

export function CreateGroupDialog({
  categories,
  defaultCategoryId,
}: {
  categories: Pick<CategoryRow, "id" | "name">[];
  defaultCategoryId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<
    GroupActionState,
    FormData
  >(createGroupAction, undefined);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Plus className="size-4" />
            Buat kelompok
          </Button>
        }
      />
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Buat kelompok belajar</DialogTitle>
          <DialogDescription>
            Ajak teman belajar satu topik. Kamu otomatis menjadi pemilik
            kelompok.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          {state?.error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="group-name">Nama kelompok</Label>
            <Input
              id="group-name"
              name="name"
              placeholder="Contoh: Belajar Python Bareng"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="group-description">Deskripsi</Label>
            <Textarea
              id="group-description"
              name="description"
              rows={3}
              maxLength={800}
              placeholder="Apa yang akan dipelajari dan siapa yang cocok bergabung?"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="group-category">Kategori</Label>
              <select
                id="group-category"
                name="category_id"
                defaultValue={defaultCategoryId ?? ""}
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
              <Label htmlFor="group-visibility">Akses</Label>
              <select
                id="group-visibility"
                name="visibility"
                defaultValue="public"
                className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="public">Publik — siapa saja bisa gabung</option>
                <option value="private">Privat — perlu persetujuan</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="group-max">Batas anggota (opsional)</Label>
            <Input
              id="group-max"
              name="max_members"
              type="number"
              min={2}
              placeholder="Kosongkan jika tanpa batas"
            />
          </div>

          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Buat kelompok
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
