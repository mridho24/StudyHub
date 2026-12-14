"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  Flame,
  Loader2,
  MessageSquare,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import {
  deleteNotificationAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/actions/notifications";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { NotificationRow } from "@/types/database";

const typeMeta: Record<
  string,
  { icon: typeof Bell; tone: string }
> = {
  forum_answer: {
    icon: MessageSquare,
    tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
  },
  best_answer: {
    icon: Award,
    tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  badge_earned: {
    icon: Trophy,
    tone: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  },
  group_approved: {
    icon: Users,
    tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  },
  group_joined: {
    icon: Users,
    tone: "bg-teal-500/12 text-teal-600 dark:text-teal-400",
  },
  material_published: {
    icon: BookOpen,
    tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  },
  streak: {
    icon: Flame,
    tone: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
  },
};

export function MarkAllReadButton({ disabled }: { disabled?: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={disabled || pending}
      onClick={() =>
        startTransition(async () => {
          const result = await markAllNotificationsReadAction();
          if (result?.message) toast.success(result.message);
          router.refresh();
        })
      }
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <CheckCheck className="size-4" />
      )}
      Tandai semua dibaca
    </Button>
  );
}

export function NotificationItem({
  notification,
}: {
  notification: NotificationRow;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const meta = typeMeta[notification.type] ?? {
    icon: Bell,
    tone: "bg-primary/10 text-primary",
  };

  function openNotification() {
    startTransition(async () => {
      if (!notification.is_read) {
        await markNotificationReadAction(notification.id);
      }
      if (notification.link) {
        router.push(notification.link);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <Card
      className={cn(
        "flex items-start gap-3 rounded-2xl p-4",
        !notification.is_read && "border-primary/30 bg-primary/[0.03]",
      )}
    >
      <button
        type="button"
        onClick={openNotification}
        disabled={pending}
        className="flex min-w-0 flex-1 items-start gap-3 text-left"
      >
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl",
            meta.tone,
          )}
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <meta.icon className="size-4" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{notification.title}</p>
            {!notification.is_read ? (
              <span className="size-1.5 shrink-0 rounded-full bg-primary" />
            ) : null}
          </div>
          {notification.body ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {notification.body}
            </p>
          ) : null}
          <p className="mt-1 text-xs text-muted-foreground">
            {relativeTime(notification.created_at)}
          </p>
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        {notification.link ? (
          <ButtonLink
            size="icon-sm"
            variant="ghost"
            href={notification.link}
            aria-label="Buka tautan"
          >
            <MessageSquare className="size-3.5" />
          </ButtonLink>
        ) : null}
        <Button
          size="icon-sm"
          variant="ghost"
          className="text-rose-600 dark:text-rose-400"
          disabled={pending}
          aria-label="Hapus notifikasi"
          onClick={() =>
            startTransition(async () => {
              const result = await deleteNotificationAction(notification.id);
              if (result?.message) toast.success(result.message);
              router.refresh();
            })
          }
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </Card>
  );
}
