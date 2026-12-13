"use client";

import { useTransition } from "react";
import { Loader2, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { startQuizAction } from "@/lib/actions/quiz";

export function StartQuizButton({
  quizId,
  slug,
  questionCount,
}: {
  quizId: string;
  slug: string;
  questionCount: number;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      size="lg"
      className="h-12 rounded-xl px-6 text-base"
      disabled={pending || questionCount === 0}
      onClick={() => {
        startTransition(async () => {
          await startQuizAction(quizId, slug);
        });
      }}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Play className="size-4" />
      )}
      {questionCount === 0 ? "Belum ada soal" : "Mulai kuis"}
    </Button>
  );
}
