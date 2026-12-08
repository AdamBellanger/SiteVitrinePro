import { Quote } from "lucide-react";
import { DraftSlot } from "@/components/ui/draft-slot";
import { Section, SectionHeader } from "@/components/ui/layout";
import { testimonials } from "@/content/testimonials";
import { showDrafts } from "@/lib/drafts";

/**
 * Avis clients : affichés uniquement s'il en existe de vrais (src/content/testimonials.ts).
 * Liste vide → section masquée en production, emplacement de rappel en développement.
 */
export function Testimonials() {
  if (testimonials.length === 0) {
    if (!showDrafts) return null;
    return (
      <Section labelledBy="testimonials-title">
        <SectionHeader id="testimonials-title" eyebrow="Avis clients" title="Ils m'ont fait confiance" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <DraftSlot key={n}>
              Emplacement pour un vrai avis client n°{n}. Ajoutez-le dans <code>src/content/testimonials.ts</code>{" "}
              (avec l&apos;accord écrit du client). Cette section reste invisible en production tant que la liste est
              vide.
            </DraftSlot>
          ))}
        </div>
      </Section>
    );
  }

  return (
    <Section labelledBy="testimonials-title">
      <SectionHeader id="testimonials-title" eyebrow="Avis clients" title="Ils m'ont fait confiance" />
      <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((t) => (
          <li key={t.author} className="reveal">
            <figure className="flex h-full flex-col rounded-lg border border-line bg-surface p-7 shadow-xs">
              <Quote aria-hidden="true" className="size-7 text-accent" />
              <blockquote className="mt-4 flex-1 font-display text-lg leading-snug text-ink">
                « {t.quote} »
              </blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="font-semibold text-ink">{t.author}</span>
                <span className="block text-ink-muted">
                  {t.role}
                  {t.source && ` · Avis ${t.source}`}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
