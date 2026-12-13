import {
  BookOpen,
  Code2,
  FlaskConical,
  GraduationCap,
  Languages,
  Palette,
  Sigma,
  TrendingUp,
} from "lucide-react";

import { cn } from "@/lib/utils";

const icons = {
  Code2,
  Sigma,
  Languages,
  FlaskConical,
  Palette,
  TrendingUp,
  GraduationCap,
} as const;

const colors: Record<string, string> = {
  violet: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  sky: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
  amber: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  emerald: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  rose: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  orange: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
  teal: "bg-teal-500/12 text-teal-600 dark:text-teal-400",
};

export function CategoryIcon({
  icon,
  color,
  className,
}: {
  icon?: string | null;
  color?: string | null;
  className?: string;
}) {
  const Icon = (icon && icons[icon as keyof typeof icons]) || BookOpen;
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl",
        color ? colors[color] ?? "bg-primary/10 text-primary" : "bg-primary/10 text-primary",
        className,
      )}
    >
      <Icon className="size-4" strokeWidth={2.2} />
    </span>
  );
}
