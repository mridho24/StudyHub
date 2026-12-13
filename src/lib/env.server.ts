import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10),
});

const parsed = serverEnvSchema.safeParse({
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
});

if (!parsed.success) {
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY belum diisi di .env.local. Key ini hanya boleh dipakai di server.",
  );
}

export const serverEnv = parsed.data;
