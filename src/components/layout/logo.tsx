import Link from "next/link";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

export function Logo({ inverse, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex min-h-tap items-center gap-2.5 sm:gap-3", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-9 place-items-center rounded-md font-display text-[0.95rem] font-semibold tracking-tight transition-transform duration-300 ease-out-soft group-hover:-rotate-6",
          inverse ? "bg-paper text-ink" : "bg-ink text-paper",
        )}
      >
        ab
      </span>
      <span className="flex flex-col leading-none max-[359px]:sr-only">
        <span className="font-display text-[1.05rem] font-medium sm:text-[1.15rem] tracking-tight">{site.name}</span>
        <span className={cn("mt-1 hidden text-xs sm:block", inverse ? "text-ink-inverse-muted" : "text-ink-muted")}>
          Développeur web freelance
        </span>
      </span>
      {/* Le nom accessible contient le texte visible (WCAG 2.5.3) */}
      <span className="sr-only">, accueil</span>
    </Link>
  );
}
