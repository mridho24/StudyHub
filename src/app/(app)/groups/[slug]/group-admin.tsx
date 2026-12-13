"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus, X } from "lucide-react";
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
import {
  createAgendaAction,
  reviewMemberAction,
} from "@/lib/actions/groups";

export function AgendaDialog({
  groupId,
  slug,
}: {
  groupId: string;
  slug: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" variant="outline">
            <Plus className="size-4" />
            Tambah agenda
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Jadwalkan sesi belajar</DialogTitle>
          <DialogDescription>
            Tambahkan agenda agar anggota tahu kapan belajar bersama.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            setPending(true);
            void createAgendaAction(groupId, slug, formData)
              .then((result) => {
                if (result?.error) {
                  toast.error(result.error);
                  return;
                }
                toast.success(result?.message ?? "Agenda ditambahkan.");
                setOpen(false);
                router.refresh();
              })
              .finally(() => setPending(false));
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="agenda-title">Judul sesi</Label>
            <Input
              id="agenda-title"
              name="title"
              placeholder="Contoh: Latihan bareng soal limit"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="agenda-starts">Waktu mulai</Label>
              <Input
                id="agenda-starts"
                name="starts_at"
                type="datetime-local"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="agenda-duration">Durasi (menit)</Label>
              <Input
                id="agenda-duration"
                name="duration_minutes"
                type="number"
                min={15}
                max={600}
                defaultValue={60}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="agenda-location">Lokasi / tautan (opsional)</Label>
            <Input
              id="agenda-location"
              name="location"
              placeholder="Ruang kelas, Discord, Google Meet..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="agenda-description">Catatan (opsional)</Label>
            <Textarea
              id="agenda-description"
              name="description"
              rows={3}
              maxLength={400}
              placeholder="Apa yang perlu disiapkan anggota?"
            />
          </div>

          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Simpan agenda
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PendingMemberActions({
  groupId,
  userId,
  slug,
}: {
  groupId: string;
  userId: string;
  slug: string;
}) {
  const [pending, setPending] = useState<"approve" | "reject" | null>(null);
  const router = useRouter();

  function run(action: "approve" | "reject") {
    setPending(action);
    void reviewMemberAction(groupId, userId, action, slug)
      .then((result) => {
        if (result?.error) toast.error(result.error);
        else {
          toast.success("Permintaan diproses.");
          router.refresh();
        }
      })
      .finally(() => setPending(null));
  }

  return (
    <div className="flex gap-1.5">
      <Button
        size="sm"
        variant="outline"
        className="size-8 p-0 text-emerald-600 dark:text-emerald-400"
        disabled={pending !== null}
        onClick={() => run("approve")}
        aria-label="Setujui"
      >
        {pending === "approve" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Check className="size-4" />
        )}
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="size-8 p-0 text-rose-600 dark:text-rose-400"
        disabled={pending !== null}
        onClick={() => run("reject")}
        aria-label="Tolak"
      >
        {pending === "reject" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <X className="size-4" />
        )}
      </Button>
    </div>
  );
}
