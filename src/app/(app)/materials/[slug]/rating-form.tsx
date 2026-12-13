"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  rateMaterialAction,
  type MaterialActionState,
} from "@/lib/actions/materials";
import { cn } from "@/lib/utils";

export function RatingForm({
  materialId,
  initialRating,
  initialComment,
}: {
  materialId: string;
  initialRating: number;
  initialComment: string;
}) {
  const [rating, setRating] = useState(initialRating);
  const [hovered, setHovered] = useState(0);
  const [state, formAction, pending] = useActionState<
    MaterialActionState,
    FormData
  >(rateMaterialAction, undefined);

  useEffect(() => {
    if (state?.message) toast.success(state.message);
    if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="material_id" value={materialId} />
      <input type="hidden" name="rating" value={rating} />

      {state?.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label>Penilaianmu</Label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHovered(value)}
              onMouseLeave={() => setHovered(0)}
              className="rounded p-0.5 transition-transform hover:scale-110"
              aria-label={`Beri ${value} bintang`}
            >
              <Star
                className={cn(
                  "size-6",
                  (hovered || rating) >= value
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/40",
                )}
              />
            </button>
          ))}
          <span className="ml-1 text-sm text-muted-foreground">
            {rating > 0 ? `${rating}/5` : "Pilih bintang"}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="comment">Komentar (opsional)</Label>
        <Textarea
          id="comment"
          name="comment"
          rows={3}
          maxLength={600}
          defaultValue={initialComment}
          placeholder="Apa yang membantu dari materi ini?"
        />
      </div>

      <Button type="submit" disabled={pending || rating < 1}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        {initialRating > 0 ? "Perbarui penilaian" : "Kirim penilaian"}
      </Button>
    </form>
  );
}
