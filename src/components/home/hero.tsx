import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { EstimatePreview } from "@/components/estimate-preview";
import { ButtonLink } from "@/components/ui/button";
import { Container, Eyebrow } from "@/components/ui/layout";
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
    <section aria-labelledby="hero-title" className="border-b border-line">
      <Container className="grid items-center gap-14 pt-12 pb-section sm:pt-16 lg:grid-cols-[1.3fr_1fr] lg:gap-14 lg:pt-24">
        <div>
          <Eyebrow>{hero.eyebrow}</Eyebrow>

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

          <ul className="mt-10 grid grid-cols-3 border-t border-line pt-6 text-sm">
            {hero.commitments.map((item, i) => (
              <li key={item.label} className={i > 0 ? "border-l border-line pl-4 sm:pl-6" : "pr-4"}>
                <span className="block font-display text-xl text-ink sm:text-2xl">{item.value}</span>
                <span className="mt-1 block leading-snug text-ink-muted">{item.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <EstimatePreview />
      </Container>
    </section>
  );
}
