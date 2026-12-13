"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Clock, Loader2, LogOut, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { joinGroupAction, leaveGroupAction } from "@/lib/actions/groups";

export function GroupMembershipButton({
  groupId,
  slug,
  membership,
  isOwner,
  isFull,
}: {
  groupId: string;
  slug: string;
  membership: { status: "pending" | "active" } | null;
  isOwner: boolean;
  isFull: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  if (isOwner) {
    return (
      <Button variant="secondary" disabled>
        <UserPlus className="size-4" />
        Kamu pemilik
      </Button>
    );
  }

  if (membership?.status === "active") {
    return (
      <Button
        variant="outline"
        disabled={pending}
        onClick={() => {
          if (!confirming) {
            setConfirming(true);
            return;
          }
          startTransition(async () => {
            const result = await leaveGroupAction(groupId, slug);
            if (result?.error) toast.error(result.error);
            else {
              toast.success(result?.message ?? "Kamu keluar dari kelompok.");
              router.refresh();
            }
          });
        }}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <LogOut className="size-4" />
        )}
        {confirming ? "Yakin keluar?" : "Keluar kelompok"}
      </Button>
    );
  }

  if (membership?.status === "pending") {
    return (
      <Button variant="secondary" disabled>
        <Clock className="size-4" />
        Menunggu persetujuan
      </Button>
    );
  }

  return (
    <Button
      disabled={pending || isFull}
      onClick={() =>
        startTransition(async () => {
          const result = await joinGroupAction(groupId, slug);
          if (result?.error) toast.error(result.error);
          else {
            toast.success(result?.message ?? "Berhasil bergabung.");
            router.refresh();
          }
        })
      }
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <UserPlus className="size-4" />
      )}
      {isFull ? "Kelompok penuh" : "Gabung kelompok"}
    </Button>
  );
}
