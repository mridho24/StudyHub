import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

type NotificationInput = {
  userId: string;
  type: string;
  title: string;
  body?: string | null;
  link?: string | null;
};

/**
 * Membuat notifikasi untuk pengguna lain. Dipakai untuk event yang dipicu
 * oleh orang lain (jawaban baru, jawaban terbaik, persetujuan kelompok).
 */
export async function notifyUser({
  userId,
  type,
  title,
  body,
  link,
}: NotificationInput) {
  const admin = createAdminClient();
  await admin.from("notifications").insert({
    user_id: userId,
    type,
    title,
    body: body ?? null,
    link: link ?? null,
  });
}
