"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Loader2,
  Pin,
  PinOff,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  deleteNoteAction,
  toggleNotePinAction,
} from "@/lib/actions/notes";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { NoteRow } from "@/types/database";

export function NoteCard({
  note,
  category,
  material,
  children,
}: {
  note: NoteRow;
  category?: { name: string } | null;
  material?: { title: string; slug: string } | null;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <Card
      className={cn(
        "flex h-full flex-col rounded-2xl p-5",
        note.is_pinned && "border-primary/30 bg-primary/[0.03]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {note.is_pinned ? (
              <Badge className="gap-1 rounded-full bg-primary/12 text-[0.65rem] text-primary">
                <Pin className="size-3" />
                Disematkan
              </Badge>
            ) : null}
            {category ? (
              <Badge variant="secondary" className="rounded-full text-[0.65rem]">
                {category.name}
              </Badge>
            ) : null}
          </div>
          <h3 className="mt-1.5 line-clamp-1 font-semibold">{note.title}</h3>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            size="icon-sm"
            variant="ghost"
            disabled={pending}
            aria-label={note.is_pinned ? "Lepas sematan" : "Sematkan catatan"}
            onClick={() =>
              startTransition(async () => {
                const result = await toggleNotePinAction(note.id, !note.is_pinned);
                if (result?.message) toast.success(result.message);
                router.refresh();
              })
            }
          >
            {pending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : note.is_pinned ? (
              <PinOff className="size-3.5" />
            ) : (
              <Pin className="size-3.5" />
            )}
          </Button>
          {children}
          <Button
            size="icon-sm"
            variant="ghost"
            className="text-rose-600 dark:text-rose-400"
            disabled={pending}
            aria-label="Hapus catatan"
            onClick={() => {
              if (!confirmingDelete) {
                setConfirmingDelete(true);
                window.setTimeout(() => setConfirmingDelete(false), 3000);
                return;
              }
              startTransition(async () => {
                const result = await deleteNoteAction(note.id);
                if (result?.message) toast.success(result.message);
                router.refresh();
              });
            }}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <p className="mt-2 line-clamp-5 whitespace-pre-line text-sm text-muted-foreground">
        {note.content}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-xs text-muted-foreground">
        {material ? (
          <Link
            href={`/materials/${material.slug}`}
            className="inline-flex items-center gap-1 hover:text-primary"
          >
            <BookOpen className="size-3.5" />
            {material.title}
          </Link>
        ) : null}
        <span className={cn(material && "ml-auto")}>
          {relativeTime(note.updated_at)}
        </span>
      </div>
    </Card>
  );
}
