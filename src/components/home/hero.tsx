import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { EstimatePreview } from "@/components/estimate-preview";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/layout";
import { hero } from "@/content/home";
import { primaryCta } from "@/content/navigation";

/** Transforme « texte [mot] texte » en texte avec le mot souligné. */
function renderTitle(title: string) {
  return title.split(/(\[[^\]]+\])/).map((part, i) =>
    part.startsWith("[") ? (
      <span key={i} className="mark-underline italic">
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    ),
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* Trame « plan d'atelier » très discrète */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [mask-image:radial-gradient(70%_60%_at_85%_20%,black,transparent_75%)] bg-[size:48px_48px] opacity-60"
      />
      <Container className="grid items-center gap-14 pt-10 pb-section sm:pt-16 lg:grid-cols-[1.3fr_1fr] lg:gap-14 lg:pt-24">
        <div>
          <p className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-muted shadow-xs">
            <span aria-hidden="true" className="pulse-dot size-2 rounded-full bg-success" />
            <span className="sm:hidden">{hero.availability.short}</span>
            <span className="hidden sm:inline">{hero.availability.long}</span>
          </p>

          <h1 id="hero-title" className="mt-6 text-display text-ink">
            {renderTitle(hero.title)}
          </h1>

          <p className="mt-6 max-w-xl text-lead text-ink-muted">{hero.lead}</p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <ButtonLink href={primaryCta.href} size="lg" className="group">
              {primaryCta.label}
              <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </ButtonLink>
            <Link
              href="/tarifs"
              className="inline-flex min-h-tap items-center justify-center font-semibold text-ink underline decoration-line-strong decoration-1 underline-offset-[6px] transition-colors hover:decoration-ink sm:justify-start"
            >
              Voir les tarifs
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
            {hero.reassurance.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check aria-hidden="true" className="size-4 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <EstimatePreview />
      </Container>
    </section>
  );
}
