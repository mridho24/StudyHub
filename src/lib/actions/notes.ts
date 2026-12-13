"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type NoteActionState = {
  error?: string;
  message?: string;
} | undefined;

const noteSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  content: z.string().trim().min(1, "Isi catatan tidak boleh kosong.").max(20000),
  category_id: z.string().uuid().optional().or(z.literal("")),
  material_id: z.string().uuid().optional().or(z.literal("")),
});

export async function saveNoteAction(
  _prevState: NoteActionState,
  formData: FormData,
): Promise<NoteActionState> {
  const profile = await requireProfile();
  const parsed = noteSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title") ?? "",
    content: formData.get("content"),
    category_id: formData.get("category_id") ?? "",
    material_id: formData.get("material_id") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Catatan tidak valid." };
  }

  const supabase = await createClient();
  const payload = {
    title: parsed.data.title?.trim() || "Catatan tanpa judul",
    content: parsed.data.content,
    category_id: parsed.data.category_id || null,
    material_id: parsed.data.material_id || null,
  };

  if (parsed.data.id) {
    const { data: existing } = await supabase
      .from("notes")
      .select("user_id")
      .eq("id", parsed.data.id)
      .maybeSingle();

    if (!existing || existing.user_id !== profile.id) {
      return { error: "Catatan tidak ditemukan." };
    }

    const { error } = await supabase
      .from("notes")
      .update(payload)
      .eq("id", parsed.data.id);

    if (error) return { error: "Gagal menyimpan catatan." };
  } else {
    const { error } = await supabase.from("notes").insert({
      ...payload,
      user_id: profile.id,
    });

    if (error) return { error: "Gagal membuat catatan." };
  }

  revalidatePath("/notes");
  return {
    message: parsed.data.id ? "Catatan diperbarui." : "Catatan dibuat.",
  };
}

export async function deleteNoteAction(noteId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();
  await supabase
    .from("notes")
    .delete()
    .eq("id", noteId)
    .eq("user_id", profile.id);
  revalidatePath("/notes");
  return { message: "Catatan dihapus." };
}

export async function toggleNotePinAction(noteId: string, pinned: boolean) {
  const profile = await requireProfile();
  const supabase = await createClient();
  await supabase
    .from("notes")
    .update({ is_pinned: pinned })
    .eq("id", noteId)
    .eq("user_id", profile.id);
  revalidatePath("/notes");
  return { message: pinned ? "Catatan disematkan." : "Sematan dilepas." };
}
