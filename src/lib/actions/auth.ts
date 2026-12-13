"use server";

import { redirect } from "next/navigation";
import type { ZodError } from "zod";

import { publicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

export type AuthState = {
  error?: string;
  message?: string;
} | undefined;

function firstIssue(error: ZodError) {
  return error.issues[0]?.message ?? "Data yang dikirim tidak valid.";
}

function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  if (next.startsWith("/") && !next.startsWith("//")) return next;
  return "/dashboard";
}

export async function signInAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.message.toLowerCase().includes("invalid login credentials")) {
      return { error: "Email atau password salah. Coba lagi." };
    }
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return {
        error:
          "Email belum dikonfirmasi. Buka tautan verifikasi di kotak masukmu, atau minta admin mematikan konfirmasi email.",
      };
    }
    return { error: "Gagal masuk. Silakan coba lagi." };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signUpAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    full_name: formData.get("full_name"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", parsed.data.username)
    .maybeSingle();

  if (existing) {
    return { error: "Username sudah dipakai. Pilih yang lain." };
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        username: parsed.data.username,
        full_name: parsed.data.full_name,
      },
      emailRedirectTo: `${publicEnv.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already registered")) {
      return { error: "Email ini sudah terdaftar. Silakan masuk." };
    }
    if (
      error.message.toLowerCase().includes("duplicate") ||
      error.message.toLowerCase().includes("unique")
    ) {
      return { error: "Username sudah dipakai. Pilih yang lain." };
    }
    return { error: "Gagal membuat akun. Silakan coba lagi." };
  }

  if (!data.session) {
    return {
      message:
        "Akun berhasil dibuat. Cek email untuk mengonfirmasi, lalu masuk kembali.",
    };
  }

  redirect("/onboarding");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
