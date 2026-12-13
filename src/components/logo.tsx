import Link from "next/link";
import { GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact = false,
  href = "/",
}: {
  className?: string;
  compact?: boolean;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2.5", className)}
      aria-label="StudyHub"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-primary/55 text-primary-foreground shadow-soft">
        <GraduationCap className="size-5" strokeWidth={2.4} />
      </span>
      {!compact && (
        <span className="text-lg font-extrabold tracking-tight">
          Study<span className="text-primary">Hub</span>
        </span>
      )}
    </Link>
  );
}
