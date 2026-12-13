"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ReportStatus, UserRole } from "@/types/database";

export async function setUserRoleAction(userId: string, role: UserRole) {
  const admin = await requireAdmin();
  if (userId === admin.id) {
    return { error: "Kamu tidak bisa mengubah peran akunmu sendiri." };
  }

  const parsedRole = z.enum(["student", "mentor", "admin"]).safeParse(role);
  if (!parsedRole.success) return { error: "Peran tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role: parsedRole.data })
    .eq("id", userId);

  if (error) return { error: "Gagal mengubah peran pengguna." };

  revalidatePath("/admin");
  return { message: "Peran pengguna diperbarui." };
}

export async function setMaterialStatusAction(
  materialId: string,
  status: "published" | "rejected",
) {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("materials")
    .update({
      status,
      published_at:
        status === "published" ? new Date().toISOString() : undefined,
    })
    .eq("id", materialId);

  if (error) return { error: "Gagal memperbarui materi." };

  revalidatePath("/admin");
  revalidatePath("/materials");
  return {
    message:
      status === "published" ? "Materi diterbitkan." : "Materi ditolak.",
  };
}

export async function resolveReportAction(
  reportId: string,
  status: Extract<ReportStatus, "resolved" | "dismissed">,
) {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("reports")
    .update({
      status,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", reportId);

  if (error) return { error: "Gagal memperbarui laporan." };

  revalidatePath("/admin");
  return {
    message: status === "resolved" ? "Laporan ditandai selesai." : "Laporan diabaikan.",
  };
}
