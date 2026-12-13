import Link from "next/link";
import { Bell, BellOff } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

import { MarkAllReadButton, NotificationItem } from "./notification-items";

export const metadata = {
  title: "Notifikasi",
};

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const profile = await requireOnboardedProfile();
  const params = await searchParams;
  const filter = params.filter === "unread" ? "unread" : "all";

  const supabase = await createClient();

  let query = supabase
    .from("notifications")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (filter === "unread") {
    query = query.eq("is_read", false);
  }

  const { data: notifications } = await query;

  const { count: unreadCount } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", profile.id)
    .eq("is_read", false);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Notifikasi
            {(unreadCount ?? 0) > 0 ? (
              <Badge className="rounded-full bg-primary/12 text-primary">
                {unreadCount} baru
              </Badge>
            ) : null}
          </h1>
          <p className="text-sm text-muted-foreground">
            Kabar terbaru tentang diskusi, badge, dan kelompokmu.
          </p>
        </div>
        <MarkAllReadButton disabled={(unreadCount ?? 0) === 0} />
      </div>

      <div className="flex gap-2">
        <Link
          href="/notifications"
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            filter === "all"
              ? "border-primary bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted",
          )}
        >
          Semua
        </Link>
        <Link
          href="/notifications?filter=unread"
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            filter === "unread"
              ? "border-primary bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted",
          )}
        >
          Belum dibaca
        </Link>
      </div>

      {notifications && notifications.length > 0 ? (
        <div className="space-y-2.5">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={filter === "unread" ? BellOff : Bell}
          title={
            filter === "unread"
              ? "Tidak ada notifikasi baru"
              : "Belum ada notifikasi"
          }
          description="Notifikasi akan muncul saat ada jawaban baru, badge, atau aktivitas kelompok."
        />
      )}
    </div>
  );
}
