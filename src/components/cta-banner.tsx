import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/layout";
import { primaryCta } from "@/content/navigation";
import { site } from "@/content/site";

type CtaBannerProps = {
  title?: string;
  text?: string;
};

/** Bandeau d'appel à l'action final, réutilisable en bas de chaque page. */
export function CtaBanner({
  title = "Parlons de votre projet.",
  text = "Décrivez-le en 2 minutes et voyez tout de suite une fourchette de prix. Je reviens vers vous avec un devis ferme sous 48 h.",
}: CtaBannerProps) {
  return (
    <section aria-labelledby="cta-title" className="py-section">
      <Container>
        <div
          data-surface="inverse"
          className="relative overflow-hidden rounded-xl bg-ink-block px-6 py-14 text-ink-inverse sm:px-12 sm:py-16 lg:px-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_55%,transparent),transparent)] opacity-70"
          />
          <div className="relative grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 id="cta-title" className="text-h2">
                {title}
              </h2>
              <p className="mt-5 max-w-xl text-lead text-ink-inverse-muted">{text}</p>
            </div>
            <div className="flex flex-col gap-4 lg:items-end">
              <ButtonLink href={primaryCta.href} variant="inverse" size="lg" className="group">
                {primaryCta.label}
                <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </ButtonLink>
              <p className="text-sm text-ink-inverse-muted lg:text-right">
                ou par e-mail :{" "}
                <a
                  href={`mailto:${site.contact.email}`}
                  className="font-semibold text-ink-inverse underline underline-offset-4"
                >
                  {site.contact.email}
                </a>
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
