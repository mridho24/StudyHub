"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import {
  Award,
  ChevronUp,
  Loader2,
  MessageSquare,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  addCommentAction,
  createAnswerAction,
  deleteThreadAction,
  markBestAnswerAction,
  toggleAnswerVoteAction,
  type ForumActionState,
} from "@/lib/actions/forum";
import { cn } from "@/lib/utils";

export function AnswerForm({ threadId }: { threadId: string }) {
  const [state, formAction, pending] = useActionState<
    ForumActionState,
    FormData
  >(createAnswerAction.bind(null, threadId), undefined);
  const router = useRouter();

  useEffect(() => {
    if (state?.message) router.refresh();
  }, [state?.message, router]);

  return (
    <form action={formAction} className="space-y-3">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state?.message ? (
        <Alert>
          <AlertDescription className="text-emerald-600 dark:text-emerald-400">
            {state.message}
          </AlertDescription>
        </Alert>
      ) : null}

      <Textarea
        name="body"
        rows={5}
        maxLength={8000}
        required
        placeholder="Tulis jawabanmu di sini. Jelaskan langkah-langkahnya agar mudah diikuti."
      />
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Kirim jawaban
        </Button>
        <span className="text-xs text-muted-foreground">
          +8 XP untuk setiap jawaban
        </span>
      </div>
    </form>
  );
}

export function VoteButton({
  answerId,
  threadId,
  initialCount,
  initialVoted,
}: {
  answerId: string;
  threadId: string;
  initialCount: number;
  initialVoted: boolean;
}) {
  const [count, setCount] = useState(initialCount);
  const [voted, setVoted] = useState(initialVoted);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await toggleAnswerVoteAction(answerId, threadId);
          if (result?.voted) {
            setCount((value) => value + 1);
            setVoted(true);
          } else {
            setCount((value) => Math.max(0, value - 1));
            setVoted(false);
          }
        })
      }
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors",
        voted
          ? "border-primary bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted",
      )}
      aria-label="Beri suara membantu"
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <ChevronUp className="size-4" />
      )}
      {count}
    </button>
  );
}

export function MarkBestButton({
  threadId,
  answerId,
  isBest,
}: {
  threadId: string;
  answerId: string;
  isBest: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <Button
      size="sm"
      variant={isBest ? "secondary" : "outline"}
      className={cn(
        isBest && "text-emerald-600 dark:text-emerald-400",
      )}
      disabled={pending || isBest}
      onClick={() =>
        startTransition(async () => {
          const result = await markBestAnswerAction(threadId, answerId);
          if (result?.error) toast.error(result.error);
          else {
            toast.success(result?.message ?? "Jawaban terbaik ditandai.");
            router.refresh();
          }
        })
      }
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Award className="size-3.5" />
      )}
      {isBest ? "Jawaban terbaik" : "Tandai terbaik"}
    </Button>
  );
}

export function CommentForm({
  answerId,
  threadId,
  count,
}: {
  answerId: string;
  threadId: string;
  count: number;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const [comments, setComments] = useState(count);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <MessageSquare className="size-3.5" />
        Komentar{comments > 0 ? ` (${comments})` : ""}
      </button>
    );
  }

  return (
    <form
      className="mt-2 flex items-start gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const form = event.currentTarget;
        startTransition(async () => {
          const result = await addCommentAction(answerId, threadId, formData);
          if (result?.error) {
            toast.error(result.error);
            return;
          }
          form.reset();
          setComments((value) => value + 1);
          setOpen(false);
          router.refresh();
        });
      }}
    >
      <Textarea
        name="body"
        rows={2}
        maxLength={500}
        placeholder="Tulis komentar singkat..."
        className="min-h-9 flex-1 text-sm"
        required
      />
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Send className="size-3.5" />
        )}
      </Button>
    </form>
  );
}

export function DeleteThreadButton({ threadId }: { threadId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      className="text-rose-600 dark:text-rose-400"
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Hapus diskusi ini? Tindakan tidak bisa dibatalkan.")) {
          return;
        }
        startTransition(async () => {
          await deleteThreadAction(threadId);
        });
      }}
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Trash2 className="size-3.5" />
      )}
      Hapus
    </Button>
  );
}
