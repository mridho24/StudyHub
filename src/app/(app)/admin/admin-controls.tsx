"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, ShieldCheck, ShieldX, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  resolveReportAction,
  setMaterialStatusAction,
  setUserRoleAction,
} from "@/lib/actions/admin";
import type { UserRole } from "@/types/database";

export function RoleSelect({
  userId,
  role,
  disabled,
}: {
  userId: string;
  role: UserRole;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <select
      value={role}
      disabled={disabled || pending}
      onChange={(event) => {
        const nextRole = event.target.value as UserRole;
        startTransition(async () => {
          const result = await setUserRoleAction(userId, nextRole);
          if (result?.error) toast.error(result.error);
          else if (result?.message) toast.success(result.message);
          router.refresh();
        });
      }}
      className="h-8 rounded-lg border border-input bg-transparent px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      aria-label="Peran pengguna"
    >
      <option value="student">Pelajar</option>
      <option value="mentor">Mentor</option>
      <option value="admin">Admin</option>
    </select>
  );
}

export function MaterialReviewButtons({
  materialId,
  status,
}: {
  materialId: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function run(next: "published" | "rejected") {
    startTransition(async () => {
      const result = await setMaterialStatusAction(materialId, next);
      if (result?.error) toast.error(result.error);
      else if (result?.message) toast.success(result.message);
      router.refresh();
    });
  }

  return (
    <div className="flex gap-1.5">
      <Button
        size="sm"
        variant="outline"
        className="text-emerald-600 dark:text-emerald-400"
        disabled={pending || status === "published"}
        onClick={() => run("published")}
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Check className="size-3.5" />
        )}
        Terbitkan
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="text-rose-600 dark:text-rose-400"
        disabled={pending || status === "rejected"}
        onClick={() => run("rejected")}
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <X className="size-3.5" />
        )}
        Tolak
      </Button>
    </div>
  );
}

export function ReportActions({ reportId }: { reportId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function run(status: "resolved" | "dismissed") {
    startTransition(async () => {
      const result = await resolveReportAction(reportId, status);
      if (result?.error) toast.error(result.error);
      else if (result?.message) toast.success(result.message);
      router.refresh();
    });
  }

  return (
    <div className="flex gap-1.5">
      <Button
        size="sm"
        variant="outline"
        className="text-emerald-600 dark:text-emerald-400"
        disabled={pending}
        onClick={() => run("resolved")}
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <ShieldCheck className="size-3.5" />
        )}
        Selesaikan
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => run("dismissed")}
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <ShieldX className="size-3.5" />
        )}
        Abaikan
      </Button>
    </div>
  );
}
