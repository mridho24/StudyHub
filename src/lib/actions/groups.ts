"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireProfile } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type GroupActionState = {
  error?: string;
  message?: string;
} | undefined;

const groupSchema = z.object({
  name: z.string().trim().min(4, "Nama kelompok minimal 4 karakter.").max(80),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter.")
    .max(800),
  category_id: z.string().uuid().optional().or(z.literal("")),
  visibility: z.enum(["public", "private"]),
  max_members: z.coerce.number().int().min(2).max(10000).optional(),
});

export async function createGroupAction(
  _prevState: GroupActionState,
  formData: FormData,
): Promise<GroupActionState> {
  const profile = await requireProfile();

  const parsed = groupSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    category_id: formData.get("category_id") ?? "",
    visibility: formData.get("visibility") ?? "public",
    max_members: formData.get("max_members") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createClient();
  let slug = slugify(parsed.data.name);
  if (!slug) slug = `kelompok-${Date.now()}`;

  const { data: conflict } = await supabase
    .from("study_groups")
    .select("slug")
    .eq("slug", slug)
    .maybeSingle();

  if (conflict) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const { data: group, error } = await supabase
    .from("study_groups")
    .insert({
      name: parsed.data.name,
      description: parsed.data.description,
      category_id: parsed.data.category_id || null,
      visibility: parsed.data.visibility,
      max_members: parsed.data.max_members ?? null,
      owner_id: profile.id,
      slug,
    })
    .select("id, slug")
    .single();

  if (error || !group) {
    return { error: "Gagal membuat kelompok. Coba lagi." };
  }

  await supabase.from("group_members").insert({
    group_id: group.id,
    user_id: profile.id,
    role: "owner",
    status: "active",
  });

  const admin = createAdminClient();
  await admin.from("learning_events").insert({
    user_id: profile.id,
    type: "group_joined",
    entity_type: "group",
    entity_id: group.id,
    points: 3,
  });

  revalidatePath("/groups");
  redirect(`/groups/${group.slug}`);
}

export async function joinGroupAction(groupId: string, slug: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: group } = await supabase
    .from("study_groups")
    .select("id, visibility, max_members, member_count")
    .eq("id", groupId)
    .maybeSingle();

  if (!group) return { error: "Kelompok tidak ditemukan." };
  if (group.max_members && group.member_count >= group.max_members) {
    return { error: "Kelompok sudah penuh." };
  }

  const isPublic = group.visibility === "public";

  const { error } = await supabase.from("group_members").insert({
    group_id: groupId,
    user_id: profile.id,
    role: "member",
    status: isPublic ? "active" : "pending",
  });

  if (error && !error.message.includes("duplicate")) {
    return { error: "Gagal bergabung. Coba lagi." };
  }

  if (isPublic) {
    const admin = createAdminClient();
    await admin.from("learning_events").insert({
      user_id: profile.id,
      type: "group_joined",
      entity_type: "group",
      entity_id: groupId,
      points: 3,
    });
  }

  revalidatePath(`/groups/${slug}`);
  revalidatePath("/groups");
  return {
    message: isPublic
      ? "Berhasil bergabung dengan kelompok."
      : "Permintaan bergabung dikirim. Tunggu persetujuan pengelola.",
  };
}

export async function leaveGroupAction(groupId: string, slug: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: group } = await supabase
    .from("study_groups")
    .select("owner_id")
    .eq("id", groupId)
    .maybeSingle();

  if (group?.owner_id === profile.id) {
    return { error: "Pemilik tidak bisa keluar. Hapus kelompok jika perlu." };
  }

  await supabase
    .from("group_members")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", profile.id);

  revalidatePath(`/groups/${slug}`);
  revalidatePath("/groups");
  return { message: "Kamu keluar dari kelompok." };
}

export async function reviewMemberAction(
  groupId: string,
  userId: string,
  action: "approve" | "reject",
  slug: string,
) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: group } = await supabase
    .from("study_groups")
    .select("owner_id")
    .eq("id", groupId)
    .maybeSingle();

  if (group?.owner_id !== profile.id) {
    return { error: "Hanya pemilik kelompok yang bisa menyetujui." };
  }

  if (action === "approve") {
    await supabase
      .from("group_members")
      .update({ status: "active" })
      .eq("group_id", groupId)
      .eq("user_id", userId);
  } else {
    await supabase
      .from("group_members")
      .delete()
      .eq("group_id", groupId)
      .eq("user_id", userId);
  }

  revalidatePath(`/groups/${slug}`);
  return { message: "Permintaan diproses." };
}

const agendaSchema = z.object({
  group_id: z.string().uuid(),
  title: z.string().trim().min(3, "Judul agenda minimal 3 karakter.").max(120),
  starts_at: z.string().min(1, "Waktu mulai wajib diisi."),
  duration_minutes: z.coerce.number().int().min(15).max(600),
  location: z.string().trim().max(160).optional().or(z.literal("")),
  description: z.string().trim().max(400).optional().or(z.literal("")),
});

export async function createAgendaAction(
  groupId: string,
  slug: string,
  formData: FormData,
) {
  const profile = await requireProfile();
  const parsed = agendaSchema.safeParse({
    group_id: groupId,
    title: formData.get("title"),
    starts_at: formData.get("starts_at"),
    duration_minutes: formData.get("duration_minutes"),
    location: formData.get("location") ?? "",
    description: formData.get("description") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("group_agendas").insert({
    group_id: groupId,
    created_by: profile.id,
    title: parsed.data.title,
    starts_at: new Date(parsed.data.starts_at).toISOString(),
    duration_minutes: parsed.data.duration_minutes,
    location: parsed.data.location || null,
    description: parsed.data.description || null,
  });

  if (error) return { error: "Gagal membuat agenda." };

  revalidatePath(`/groups/${slug}`);
  return { message: "Agenda belajar ditambahkan." };
}

const updateGroupSchema = z.object({
  name: z.string().trim().min(4).max(80),
  description: z.string().trim().min(10).max(800),
  category_id: z.string().uuid().optional().or(z.literal("")),
  visibility: z.enum(["public", "private"]),
});

export async function updateGroupAction(
  groupId: string,
  slug: string,
  formData: FormData,
): Promise<GroupActionState> {
  const profile = await requireProfile();
  const parsed = updateGroupSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    category_id: formData.get("category_id") ?? "",
    visibility: formData.get("visibility") ?? "public",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createClient();
  const { data: group } = await supabase
    .from("study_groups")
    .select("owner_id")
    .eq("id", groupId)
    .maybeSingle();

  if (group?.owner_id !== profile.id) {
    return { error: "Hanya pemilik yang bisa mengubah kelompok." };
  }

  const { error } = await supabase
    .from("study_groups")
    .update({
      name: parsed.data.name,
      description: parsed.data.description,
      category_id: parsed.data.category_id || null,
      visibility: parsed.data.visibility,
    })
    .eq("id", groupId);

  if (error) return { error: "Gagal menyimpan perubahan." };

  revalidatePath(`/groups/${slug}`);
  revalidatePath("/groups");
  return { message: "Kelompok diperbarui." };
}
