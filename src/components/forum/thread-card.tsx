import Link from "next/link";
import { Eye, MessageSquare, Pin, Users, CheckCircle2 } from "lucide-react";

import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { relativeTime } from "@/lib/format";
import type { ForumThreadRow } from "@/types/database";

export function ThreadCard({
  thread,
  author,
  category,
  group,
}: {
  thread: Pick<
    ForumThreadRow,
    | "id"
    | "title"
    | "body"
    | "created_at"
    | "answer_count"
    | "view_count"
    | "is_solved"
    | "is_pinned"
  >;
  author?: { full_name: string; avatar_url: string | null; username: string };
  category?: { name: string } | null;
  group?: { name: string; slug: string } | null;
}) {
  return (
    <Link href={`/forum/${thread.id}`} className="group block">
      <Card className="flex gap-4 rounded-2xl border-border/70 p-4 transition-all hover:-translate-y-0.5 hover:shadow-soft sm:p-5">
        <div className="hidden flex-col items-center gap-1 pt-0.5 sm:flex">
          <UserAvatar
            name={author?.full_name ?? "Pengguna"}
            src={author?.avatar_url}
            size="sm"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {thread.is_pinned ? (
              <Badge className="gap-1 rounded-full bg-primary/12 text-[0.65rem] text-primary">
                <Pin className="size-3" />
                Disematkan
              </Badge>
            ) : null}
            {thread.is_solved ? (
              <Badge className="gap-1 rounded-full bg-emerald-500/15 text-[0.65rem] text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-3" />
                Terjawab
              </Badge>
            ) : null}
            {category ? (
              <Badge
                variant="secondary"
                className="rounded-full text-[0.65rem]"
              >
                {category.name}
              </Badge>
            ) : null}
            {group ? (
              <Badge
                variant="outline"
                className="gap-1 rounded-full text-[0.65rem]"
              >
                <Users className="size-3" />
                {group.name}
              </Badge>
            ) : null}
          </div>

          <h3 className="mt-1.5 line-clamp-1 font-semibold transition-colors group-hover:text-primary">
            {thread.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {thread.body}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>
              {author?.full_name ?? "Pengguna"} · {relativeTime(thread.created_at)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="size-3.5" />
              {thread.answer_count} jawaban
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3.5" />
              {thread.view_count} dilihat
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
