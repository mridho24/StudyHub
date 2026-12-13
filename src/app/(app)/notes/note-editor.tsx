"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, NotebookPen, PenLine, Plus } from "lucide-react";
import { toast } from "sonner";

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
  saveNoteAction,
  type NoteActionState,
} from "@/lib/actions/notes";
import type { NoteRow } from "@/types/database";

type CategoryOption = { id: string; name: string };
type MaterialOption = { id: string; title: string };

function NoteForm({
  note,
  categories,
  materials,
  onDone,
}: {
  note?: NoteRow;
  categories: CategoryOption[];
  materials: MaterialOption[];
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState<
    NoteActionState,
    FormData
  >(saveNoteAction, undefined);
  const handledMessage = useRef<string | null>(null);

  useEffect(() => {
    if (state?.message && handledMessage.current !== state.message) {
      handledMessage.current = state.message;
      toast.success(state.message);
      onDone();
    }
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      {note ? <input type="hidden" name="id" value={note.id} /> : null}

      {state?.error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="note-title">Judul</Label>
        <Input
          id="note-title"
          name="title"
          defaultValue={note?.title}
          placeholder="Contoh: Rangkuman CSS Flexbox"
          maxLength={120}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="note-category">Kategori</Label>
          <select
            id="note-category"
            name="category_id"
            defaultValue={note?.category_id ?? ""}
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
          <Label htmlFor="note-material">Terkait materi</Label>
          <select
            id="note-material"
            name="material_id"
            defaultValue={note?.material_id ?? ""}
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Tidak terkait materi</option>
            {materials.map((material) => (
              <option key={material.id} value={material.id}>
                {material.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="note-content">Isi catatan</Label>
        <Textarea
          id="note-content"
          name="content"
          rows={10}
          maxLength={20000}
          required
          defaultValue={note?.content}
          placeholder="Tulis poin penting, rumus, atau hal yang ingin kamu ingat..."
          className="min-h-48"
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        {note ? "Simpan perubahan" : "Buat catatan"}
      </Button>
    </form>
  );
}

export function CreateNoteButton({
  categories,
  materials,
}: {
  categories: CategoryOption[];
  materials: MaterialOption[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Plus className="size-4" />
            Catatan baru
          </Button>
        }
      />
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Catatan baru</DialogTitle>
          <DialogDescription>
            Simpan rangkuman atau ide yang ingin kamu ingat.
          </DialogDescription>
        </DialogHeader>
        <NoteForm
          categories={categories}
          materials={materials}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export function EditNoteButton({
  note,
  categories,
  materials,
}: {
  note: NoteRow;
  categories: CategoryOption[];
  materials: MaterialOption[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="icon-sm" variant="ghost" aria-label="Edit catatan">
            <PenLine className="size-4" />
          </Button>
        }
      />
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit catatan</DialogTitle>
          <DialogDescription>Perbarui isi catatanmu.</DialogDescription>
        </DialogHeader>
        <NoteForm
          note={note}
          categories={categories}
          materials={materials}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export function EmptyNotesHint() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <NotebookPen className="size-4" />
      Catatan hanya bisa dilihat olehmu.
    </div>
  );
}
