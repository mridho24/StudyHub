import Link from "next/link";
import { Lock, Users } from "lucide-react";

import { CategoryIcon } from "@/components/category-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { StudyGroupRow } from "@/types/database";

const gradients = [
  "from-violet-500/20 via-violet-500/5 to-transparent",
  "from-sky-500/20 via-sky-500/5 to-transparent",
  "from-emerald-500/20 via-emerald-500/5 to-transparent",
  "from-amber-500/20 via-amber-500/5 to-transparent",
  "from-rose-500/20 via-rose-500/5 to-transparent",
  "from-teal-500/20 via-teal-500/5 to-transparent",
];

export function GroupCard({
  group,
  category,
  joined,
  className,
}: {
  group: Pick<
    StudyGroupRow,
    | "id"
    | "slug"
    | "name"
    | "description"
    | "visibility"
    | "member_count"
    | "max_members"
  >;
  category?: { name: string; icon: string | null; color: string | null };
  joined?: boolean;
  className?: string;
}) {
  const gradient = gradients[group.name.length % gradients.length];

  return (
    <Link href={`/groups/${group.slug}`} className="group block h-full">
      <Card
        className={cn(
          "flex h-full flex-col gap-0 overflow-hidden rounded-2xl border-border/70 p-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-soft",
          className,
        )}
      >
        <div
          className={cn(
            "relative flex h-24 items-end justify-between bg-gradient-to-br p-4",
            gradient,
          )}
        >
          <CategoryIcon
            icon={category?.icon}
            color={category?.color}
            className="size-11 rounded-2xl bg-background/70 backdrop-blur"
          />
          <div className="flex items-center gap-1.5">
            {joined ? (
              <Badge className="rounded-full bg-primary/15 text-primary">
                Diikuti
              </Badge>
            ) : null}
            {group.visibility === "private" ? (
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-transparent bg-background/85 backdrop-blur"
              >
                <Lock className="size-3" />
                Privat
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-1 font-semibold transition-colors group-hover:text-primary">
            {group.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
            {group.description}
          </p>

          <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" />
              {group.member_count}
              {group.max_members ? ` / ${group.max_members}` : ""} anggota
            </span>
            {category ? (
              <span className="truncate">{category.name}</span>
            ) : null}
          </div>
        </div>
      </Card>
    </Link>
  );
}
