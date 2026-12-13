"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus, Target } from "lucide-react";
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
import {
  createTargetAction,
  type TargetActionState,
} from "@/lib/actions/targets";

function TargetForm({ onDone }: { onDone: () => void }) {
  const [state, formAction, pending] = useActionState<
    TargetActionState,
    FormData
  >(createTargetAction, undefined);
  const handledMessage = useRef<string | null>(null);

  useEffect(() => {
    if (state?.message && handledMessage.current !== state.message) {
      handledMessage.current = state.message;
      toast.success(state.message);
      onDone();
    }
    if (state?.error) toast.error(state.error);
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="target-title">Nama target</Label>
        <Input
          id="target-title"
          name="title"
          placeholder="Contoh: Selesaikan 3 materi minggu ini"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="target-metric">Jenis</Label>
          <select
            id="target-metric"
            name="metric"
            defaultValue="materials"
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="materials">Materi selesai</option>
            <option value="quizzes">Kuis dikerjakan</option>
            <option value="points">XP terkumpul</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="target-period">Periode</Label>
          <select
            id="target-period"
            name="period"
            defaultValue="weekly"
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="daily">Harian</option>
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="target-value">Jumlah target</Label>
        <Input
          id="target-value"
          name="target_value"
          type="number"
          min={1}
          defaultValue={3}
          required
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Plus className="size-4" />
        )}
        Simpan target
      </Button>
    </form>
  );
}

export function CreateTargetButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Target className="size-4" />
            Buat target
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Target belajar baru</DialogTitle>
          <DialogDescription>
            Target kecil yang konsisten lebih efektif daripada target besar yang
            jarang tercapai.
          </DialogDescription>
        </DialogHeader>

        <TargetForm
          onDone={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
