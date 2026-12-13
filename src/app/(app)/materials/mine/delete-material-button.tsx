"use client";

import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { deleteMaterialAction } from "@/lib/actions/materials";

export function DeleteMaterialButton({
  materialId,
  slug,
}: {
  materialId: string;
  slug: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Hapus materi ini? Tindakan tidak bisa dibatalkan.")) {
          return;
        }
        startTransition(async () => {
          try {
            await deleteMaterialAction(materialId, slug);
          } catch {
            toast.success("Materi dihapus.");
          }
        });
      }}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Trash2 className="size-4" />
      )}
      Hapus
    </Button>
  );
}
