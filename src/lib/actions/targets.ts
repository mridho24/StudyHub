"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type TargetActionState = {
  error?: string;
  message?: string;
} | undefined;

const targetSchema = z.object({
  title: z.string().trim().min(3, "Judul target minimal 3 karakter.").max(120),
  metric: z.enum(["materials", "quizzes", "points"]),
  target_value: z.coerce.number().int().min(1).max(100000),
  period: z.enum(["daily", "weekly", "monthly"]),
});

export async function createTargetAction(
  _prevState: TargetActionState,
  formData: FormData,
): Promise<TargetActionState> {
  const profile = await requireProfile();
  const parsed = targetSchema.safeParse({
    title: formData.get("title"),
    metric: formData.get("metric"),
    target_value: formData.get("target_value"),
    period: formData.get("period"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createClient();
  const { count } = await supabase
    .from("study_targets")
    .select("*", { count: "exact", head: true })
    .eq("user_id", profile.id)
    .eq("is_active", true);

  if ((count ?? 0) >= 5) {
    return { error: "Maksimal 5 target aktif. Selesaikan salah satu dulu." };
  }

  const { error } = await supabase.from("study_targets").insert({
    user_id: profile.id,
    title: parsed.data.title,
    metric: parsed.data.metric,
    target_value: parsed.data.target_value,
    period: parsed.data.period,
    is_active: true,
  });

  if (error) return { error: "Gagal membuat target." };

  revalidatePath("/progress");
  revalidatePath("/dashboard");
  return { message: "Target belajar ditambahkan." };
}

export async function deactivateTargetAction(targetId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();
  await supabase
    .from("study_targets")
    .update({ is_active: false })
    .eq("id", targetId)
    .eq("user_id", profile.id);
  revalidatePath("/progress");
  revalidatePath("/dashboard");
  return { message: "Target dinonaktifkan." };
}
