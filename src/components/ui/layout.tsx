import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-site px-5 sm:px-8", className)} {...props} />;
}

type Tone = "default" | "muted" | "inverse";

const tones: Record<Tone, string> = {
  default: "",
  muted: "bg-surface-2",
  inverse: "bg-ink-block text-ink-inverse",
};

type SectionProps = ComponentProps<"section"> & { tone?: Tone; labelledBy?: string };

/** Section de page : espacement vertical fluide + ton de fond. */
export function Section({ tone = "default", labelledBy, className, children, ...props }: SectionProps) {
  return (
    <section
      aria-labelledby={labelledBy}
      data-surface={tone === "inverse" ? "inverse" : undefined}
      className={cn("py-section", tones[tone], className)}
      {...props}
    >
      <Container>{children}</Container>
    </section>
  );
}

type SectionHeaderProps = {
  id: string;
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
  inverse?: boolean;
};

export function SectionHeader({
  id,
  eyebrow,
  title,
  intro,
  align = "left",
  as: Heading = "h2",
  className,
  inverse,
}: SectionHeaderProps) {
  return (
    <header className={cn("max-w-prose", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow inverse={inverse}>{eyebrow}</Eyebrow>}
      <Heading id={id} className={cn(Heading === "h1" ? "text-display" : "text-h2", "mt-3")}>
        {title}
      </Heading>
      {intro && (
        <p className={cn("mt-5 text-lead", inverse ? "text-ink-inverse-muted" : "text-ink-muted")}>{intro}</p>
      )}
    </header>
  );
}

export function Eyebrow({ children, inverse }: { children: ReactNode; inverse?: boolean }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 text-sm font-semibold tracking-wide",
        inverse ? "text-ink-inverse-muted" : "text-primary",
      )}
    >
      <span aria-hidden="true" className={cn("h-px w-6", inverse ? "bg-ink-inverse-muted" : "bg-primary")} />
      {children}
    </p>
  );
}
