import Link from "next/link";
import { Clock, Star } from "lucide-react";

import { CategoryIcon } from "@/components/category-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { difficultyLabels } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MaterialRow } from "@/types/database";

const difficultyTone = {
  beginner:
    "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-transparent",
  intermediate:
    "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-transparent",
  advanced: "bg-rose-500/12 text-rose-700 dark:text-rose-400 border-transparent",
} as const;

const gradients = [
  "from-violet-500/25 via-violet-500/10 to-transparent",
  "from-sky-500/25 via-sky-500/10 to-transparent",
  "from-emerald-500/25 via-emerald-500/10 to-transparent",
  "from-amber-500/25 via-amber-500/10 to-transparent",
  "from-rose-500/25 via-rose-500/10 to-transparent",
];

export function MaterialCard({
  material,
  category,
  className,
}: {
  material: Pick<
    MaterialRow,
    | "id"
    | "slug"
    | "title"
    | "summary"
    | "difficulty"
    | "estimated_minutes"
    | "rating_avg"
    | "rating_count"
    | "thumbnail_url"
  >;
  category?: { name: string; slug: string; icon: string | null; color: string | null };
  className?: string;
}) {
  const gradient = gradients[material.title.length % gradients.length];

  return (
    <Link href={`/materials/${material.slug}`} className="group block h-full">
      <Card
        className={cn(
          "flex h-full flex-col overflow-hidden rounded-2xl border-border/70 pt-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-soft",
          className,
        )}
      >
        <div
          className={cn(
            "relative h-28 w-full overflow-hidden bg-gradient-to-br",
            gradient,
          )}
        >
          {material.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={material.thumbnail_url}
              alt=""
              className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <CategoryIcon
                icon={category?.icon}
                color={category?.color}
                className="size-12 rounded-2xl bg-background/70 backdrop-blur"
              />
            </div>
          )}
          <Badge
            variant="outline"
            className="absolute left-3 top-3 rounded-full border-transparent bg-background/85 backdrop-blur"
          >
            {category?.name ?? "Materi"}
          </Badge>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 font-semibold leading-snug transition-colors group-hover:text-primary">
            {material.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
            {material.summary}
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-xs text-muted-foreground">
            <Badge
              variant="outline"
              className={cn("rounded-full text-[0.7rem]", difficultyTone[material.difficulty])}
            >
              {difficultyLabels[material.difficulty]}
            </Badge>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              {material.estimated_minutes} mnt
            </span>
            {material.rating_count > 0 ? (
              <span className="ml-auto inline-flex items-center gap-1">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {Number(material.rating_avg).toFixed(1)}
              </span>
            ) : null}
          </div>
        </div>
      </Card>
    </Link>
  );
}
