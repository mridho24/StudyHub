"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Target, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { deactivateTargetAction } from "@/lib/actions/targets";
import { cn } from "@/lib/utils";
import type { StudyTargetRow } from "@/types/database";

export function TargetCard({
  target,
  current,
}: {
  target: StudyTargetRow;
  current: number;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const percent = Math.min(
    100,
    Math.round((current / Math.max(1, target.target_value)) * 100),
  );
  const done = current >= target.target_value;

  return (
    <Card className="rounded-2xl p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-xl",
              done
                ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                : "bg-primary/10 text-primary",
            )}
          >
            <Target className="size-4" />
          </span>
          <div>
            <p className="font-semibold leading-snug">{target.title}</p>
            <p className="text-xs text-muted-foreground">
              {target.period === "daily"
                ? "Harian"
                : target.period === "weekly"
                  ? "Mingguan"
                  : "Bulanan"}{" "}
              · {current}/{target.target_value}{" "}
              {target.metric === "points" ? "XP" : "aktivitas"}
            </p>
          </div>
        </div>
        <Button
          size="icon-sm"
          variant="ghost"
          disabled={pending}
          aria-label="Nonaktifkan target"
          onClick={() =>
            startTransition(async () => {
              const result = await deactivateTargetAction(target.id);
              if (result?.message) toast.success(result.message);
              router.refresh();
            })
          }
        >
          {pending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <X className="size-3.5" />
          )}
        </Button>
      </div>

      <div className="mt-4 space-y-1.5">
        <Progress
          value={percent}
          className={cn(
            "h-2",
            done && "[&_[data-slot=progress-indicator]]:bg-emerald-500",
          )}
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{percent}% tercapai</span>
          <span>{done ? "Target tercapai! 🎉" : "Terus semangat"}</span>
        </div>
      </div>
    </Card>
  );
}
