import { z } from "zod";

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username minimal 3 karakter.")
  .max(24, "Username maksimal 24 karakter.")
  .regex(
    /^[a-z0-9_]+$/,
    "Username hanya boleh berisi huruf kecil, angka, dan garis bawah.",
  );

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
});

export const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(80, "Nama lengkap terlalu panjang."),
  username: usernameSchema,
  email: z.string().trim().toLowerCase().email("Format email tidak valid."),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .max(72, "Password maksimal 72 karakter."),
});

export const onboardingSchema = z.object({
  username: usernameSchema,
  full_name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(80, "Nama lengkap terlalu panjang."),
  education_level: z.string().trim().max(60).optional().or(z.literal("")),
  bio: z.string().trim().max(280, "Bio maksimal 280 karakter.").optional().or(z.literal("")),
  interests: z.array(z.string()).max(7).default([]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
