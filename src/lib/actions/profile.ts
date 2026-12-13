"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { onboardingSchema } from "@/lib/validations/auth";

export type ProfileActionState = {
  error?: string;
  message?: string;
} | undefined;

export async function completeOnboardingAction(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const profile = await requireProfile();

  const parsed = onboardingSchema.safeParse({
    username: formData.get("username"),
    full_name: formData.get("full_name"),
    education_level: formData.get("education_level") ?? "",
    bio: formData.get("bio") ?? "",
    interests: formData.getAll("interests").map(String),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const supabase = await createClient();

  const { data: taken } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", parsed.data.username)
    .neq("id", profile.id)
    .maybeSingle();

  if (taken) {
    return { error: "Username sudah dipakai. Pilih yang lain." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      username: parsed.data.username,
      full_name: parsed.data.full_name,
      education_level: parsed.data.education_level || null,
      bio: parsed.data.bio || null,
      interests: parsed.data.interests,
      onboarding_completed: true,
    })
    .eq("id", profile.id);

  if (error) {
    return { error: "Gagal menyimpan profil. Silakan coba lagi." };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const profile = await requireProfile();

  const fullName = String(formData.get("full_name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const education = String(formData.get("education_level") ?? "").trim();
  const interests = formData.getAll("interests").map(String);

  if (fullName.length < 3) {
    return { error: "Nama minimal 3 karakter." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      bio: bio || null,
      education_level: education || null,
      interests,
    })
    .eq("id", profile.id);

  if (error) {
    return { error: "Gagal menyimpan perubahan." };
  }

  revalidatePath("/", "layout");
  return { message: "Profil berhasil diperbarui." };
}
