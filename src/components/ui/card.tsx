import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Carte de base : surface blanche, bordure fine, ombre douce. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-lg border border-line bg-surface p-6 shadow-xs sm:p-7", className)}
      {...props}
    />
  );
}

type BadgeTone = "neutral" | "primary" | "accent" | "success" | "warning";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-surface-2 text-ink-muted",
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent-strong",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
};

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        badgeTones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** Pastille d'icône carrée arrondie, utilisée pour services, bénéfices, étapes. */
export function IconTile({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-md bg-primary-soft text-primary [&_svg]:size-5",
        className,
      )}
      {...props}
    />
  );
}
