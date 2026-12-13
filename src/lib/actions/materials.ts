"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireProfile } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type MaterialActionState = {
  error?: string;
  message?: string;
} | undefined;

const MATERIAL_POINTS = 10;

async function recordMaterialEvent(
  userId: string,
  materialId: string,
  type: "material_completed" | "material_published",
  points: number,
) {
  const admin = createAdminClient();
  await admin.from("learning_events").insert({
    user_id: userId,
    type,
    entity_type: "material",
    entity_id: materialId,
    points,
  });
}

export async function toggleBookmarkAction(materialId: string, slug: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("material_bookmarks")
    .select("material_id")
    .eq("user_id", profile.id)
    .eq("material_id", materialId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("material_bookmarks")
      .delete()
      .eq("user_id", profile.id)
      .eq("material_id", materialId);
  } else {
    await supabase
      .from("material_bookmarks")
      .insert({ user_id: profile.id, material_id: materialId });
  }

  revalidatePath(`/materials/${slug}`);
  revalidatePath("/materials");
}

export async function markMaterialCompletedAction(
  materialId: string,
  slug: string,
) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("material_progress")
    .select("status")
    .eq("user_id", profile.id)
    .eq("material_id", materialId)
    .maybeSingle();

  if (existing?.status === "completed") {
    return;
  }

  await supabase.from("material_progress").upsert(
    {
      user_id: profile.id,
      material_id: materialId,
      status: "completed",
      completed_at: new Date().toISOString(),
      last_read_at: new Date().toISOString(),
    },
    { onConflict: "user_id,material_id" },
  );

  await recordMaterialEvent(
    profile.id,
    materialId,
    "material_completed",
    MATERIAL_POINTS,
  );

  revalidatePath(`/materials/${slug}`);
  revalidatePath("/materials");
  revalidatePath("/dashboard");
  revalidatePath("/progress");
}

export async function trackMaterialOpenAction(materialId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();
  const admin = createAdminClient();

  await admin.rpc("increment_material_view", { p_material_id: materialId });

  const { data: existing } = await supabase
    .from("material_progress")
    .select("material_id")
    .eq("user_id", profile.id)
    .eq("material_id", materialId)
    .maybeSingle();

  if (!existing) {
    await supabase.from("material_progress").insert({
      user_id: profile.id,
      material_id: materialId,
      status: "in_progress",
    });
  } else {
    await supabase
      .from("material_progress")
      .update({ last_read_at: new Date().toISOString() })
      .eq("user_id", profile.id)
      .eq("material_id", materialId);
  }
}

const ratingSchema = z.object({
  material_id: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(600).optional().or(z.literal("")),
});

export async function rateMaterialAction(
  _prevState: MaterialActionState,
  formData: FormData,
): Promise<MaterialActionState> {
  const profile = await requireProfile();
  const parsed = ratingSchema.safeParse({
    material_id: formData.get("material_id"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return { error: "Pilih rating antara 1 sampai 5." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("material_ratings").upsert(
    {
      user_id: profile.id,
      material_id: parsed.data.material_id,
      rating: parsed.data.rating,
      comment: parsed.data.comment || null,
    },
    { onConflict: "user_id,material_id" },
  );

  if (error) {
    return { error: "Gagal menyimpan penilaian." };
  }

  revalidatePath(`/materials`, "layout");
  return { message: "Terima kasih atas penilaianmu!" };
}

const materialFormSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(5, "Judul minimal 5 karakter.").max(140),
  summary: z.string().trim().min(10, "Ringkasan minimal 10 karakter.").max(300),
  content: z.string().trim().min(50, "Isi materi minimal 50 karakter."),
  category_id: z.string().uuid().optional().or(z.literal("")),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimated_minutes: z.coerce.number().int().min(1).max(600),
  thumbnail_url: z.string().url().optional().or(z.literal("")),
  tags: z.string().optional().or(z.literal("")),
  status: z.enum(["draft", "published"]).default("published"),
});

export async function saveMaterialAction(
  _prevState: MaterialActionState,
  formData: FormData,
): Promise<MaterialActionState> {
  const profile = await requireProfile();
  if (profile.role !== "mentor" && profile.role !== "admin") {
    return { error: "Hanya mentor atau admin yang dapat menulis materi." };
  }

  const parsed = materialFormSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    summary: formData.get("summary"),
    content: formData.get("content"),
    category_id: formData.get("category_id") ?? "",
    difficulty: formData.get("difficulty"),
    estimated_minutes: formData.get("estimated_minutes"),
    thumbnail_url: formData.get("thumbnail_url") ?? "",
    tags: formData.get("tags") ?? "",
    status: formData.get("status") ?? "published",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createClient();
  const tags = (parsed.data.tags ?? "")
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 8);

  const payload = {
    title: parsed.data.title,
    summary: parsed.data.summary,
    content: parsed.data.content,
    category_id: parsed.data.category_id || null,
    difficulty: parsed.data.difficulty,
    estimated_minutes: parsed.data.estimated_minutes,
    thumbnail_url: parsed.data.thumbnail_url || null,
    tags,
    status: parsed.data.status,
  };

  if (parsed.data.id) {
    const { data: existing } = await supabase
      .from("materials")
      .select("id, slug, author_id, published_at")
      .eq("id", parsed.data.id)
      .maybeSingle();

    if (!existing) return { error: "Materi tidak ditemukan." };
    if (existing.author_id !== profile.id && profile.role !== "admin") {
      return { error: "Kamu tidak berhak mengubah materi ini." };
    }

    const { error } = await supabase
      .from("materials")
      .update({
        ...payload,
        published_at:
          payload.status === "published"
            ? existing.published_at ?? new Date().toISOString()
            : existing.published_at,
      })
      .eq("id", parsed.data.id);

    if (error) return { error: "Gagal menyimpan perubahan materi." };

    revalidatePath("/materials");
    revalidatePath(`/materials/${existing.slug}`);
    redirect(`/materials/${existing.slug}`);
  }

  let slug = slugify(parsed.data.title);
  if (!slug) slug = `materi-${Date.now()}`;

  const { data: conflict } = await supabase
    .from("materials")
    .select("slug")
    .eq("slug", slug)
    .maybeSingle();

  if (conflict) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const { data: created, error } = await supabase
    .from("materials")
    .insert({
      ...payload,
      slug,
      author_id: profile.id,
      published_at:
        payload.status === "published" ? new Date().toISOString() : null,
    })
    .select("id, slug")
    .single();

  if (error || !created) {
    return { error: "Gagal membuat materi." };
  }

  await recordMaterialEvent(profile.id, created.id, "material_published", 15);

  revalidatePath("/materials");
  revalidatePath("/dashboard");
  redirect(`/materials/${created.slug}`);
}

export async function deleteMaterialAction(materialId: string, slug: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("materials")
    .select("author_id")
    .eq("id", materialId)
    .maybeSingle();

  if (!existing) return;
  if (existing.author_id !== profile.id && profile.role !== "admin") return;

  await supabase.from("materials").delete().eq("id", materialId);
  revalidatePath("/materials");
  revalidatePath(`/materials/${slug}`);
  redirect("/materials/mine");
}
