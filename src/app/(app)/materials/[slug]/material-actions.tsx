"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  markMaterialCompletedAction,
  toggleBookmarkAction,
} from "@/lib/actions/materials";
import { cn } from "@/lib/utils";

export function MaterialActions({
  materialId,
  slug,
  initialBookmarked,
  initialCompleted,
}: {
  materialId: string;
  slug: string;
  initialBookmarked: boolean;
  initialCompleted: boolean;
}) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [completed, setCompleted] = useState(initialCompleted);
  const [bookmarkPending, startBookmark] = useTransition();
  const [completePending, startComplete] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={bookmarked ? "secondary" : "outline"}
        disabled={bookmarkPending}
        onClick={() =>
          startBookmark(async () => {
            await toggleBookmarkAction(materialId, slug);
            setBookmarked((value) => !value);
            toast.success(
              bookmarked ? "Bookmark dihapus." : "Materi disimpan ke bookmark.",
            );
          })
        }
      >
        {bookmarkPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : bookmarked ? (
          <BookmarkCheck className="size-4" />
        ) : (
          <Bookmark className="size-4" />
        )}
        {bookmarked ? "Tersimpan" : "Simpan"}
      </Button>

      <Button
        disabled={completed || completePending}
        variant={completed ? "secondary" : "default"}
        className={cn(completed && "text-emerald-600 dark:text-emerald-400")}
        onClick={() =>
          startComplete(async () => {
            await markMaterialCompletedAction(materialId, slug);
            setCompleted(true);
            toast.success("Mantap! Materi ditandai selesai. +10 XP");
            router.refresh();
          })
        }
      >
        {completePending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <CheckCircle2 className="size-4" />
        )}
        {completed ? "Sudah selesai" : "Tandai selesai"}
      </Button>
    </div>
  );
}
