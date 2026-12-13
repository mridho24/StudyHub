"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Settings2 } from "lucide-react";
import { toast } from "sonner";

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
import { updateGroupAction } from "@/lib/actions/groups";
import type { CategoryRow, StudyGroupRow } from "@/types/database";

export function GroupEditDialog({
  group,
  categories,
}: {
  group: Pick<
    StudyGroupRow,
    "id" | "slug" | "name" | "description" | "category_id" | "visibility"
  >;
  categories: Pick<CategoryRow, "id" | "name">[];
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline">
            <Settings2 className="size-4" />
            Kelola
          </Button>
        }
      />
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Kelola kelompok</DialogTitle>
          <DialogDescription>
            Perbarui informasi kelompok yang kamu miliki.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            setPending(true);
            void updateGroupAction(group.id, group.slug, formData)
              .then((result) => {
                if (result?.error) {
                  toast.error(result.error);
                  return;
                }
                toast.success(result?.message ?? "Kelompok diperbarui.");
                setOpen(false);
                router.refresh();
              })
              .finally(() => setPending(false));
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="edit-name">Nama kelompok</Label>
            <Input
              id="edit-name"
              name="name"
              defaultValue={group.name}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Deskripsi</Label>
            <Textarea
              id="edit-description"
              name="description"
              rows={4}
              defaultValue={group.description}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-category">Kategori</Label>
              <select
                id="edit-category"
                name="category_id"
                defaultValue={group.category_id ?? ""}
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
              <Label htmlFor="edit-visibility">Akses</Label>
              <select
                id="edit-visibility"
                name="visibility"
                defaultValue={group.visibility}
                className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="public">Publik</option>
                <option value="private">Privat</option>
              </select>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Simpan perubahan
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
