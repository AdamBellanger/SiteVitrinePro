import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaBanner } from "@/components/cta-banner";
import { PageHeader } from "@/components/page-header";
import { ServiceIcon } from "@/components/service-icon";
import { IconTile } from "@/components/ui/card";
import { Container, Section, SectionHeader } from "@/components/ui/layout";
import { includedEverywhere, services } from "@/content/services";
import { formatEuro } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Services : création de site vitrine, boutique en ligne, application web",
  description:
    "Site vitrine, application web sur mesure, boutique en ligne, refonte et maintenance. Pour chaque prestation : pour qui, ce qui est inclus, le délai et le prix de départ.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        crumb="Services"
        eyebrow="Services"
        title="Ce que je peux faire pour vous"
        intro="Pour chaque prestation : à qui elle s'adresse, ce que vous obtenez concrètement, le délai et le prix de départ. Sans jargon."
      >
        <nav aria-label="Aller à un service" className="mt-10">
          <ul className="flex flex-wrap gap-2">
            {services.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-tap items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink-muted transition-colors hover:border-line-strong/50 hover:text-ink"
                >
                  <ServiceIcon name={s.icon} className="size-4 text-primary" />
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <Container>
        {services.map((service, i) => (
          <article
            key={service.id}
            id={service.id}
            aria-labelledby={`${service.id}-title`}
            className="grid gap-10 border-b border-line py-section last:border-b-0 lg:grid-cols-[1fr_1.15fr] lg:gap-16"
          >
            <div className="lg:sticky lg:top-28 lg:self-start">
              <div className="flex items-center gap-4">
                <IconTile>
                  <ServiceIcon name={service.icon} />
                </IconTile>
                <span aria-hidden="true" className="tabular font-display text-sm text-ink-subtle">
                  {String(i + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                </span>
              </div>
              <h2 id={`${service.id}-title`} className="mt-6 text-h2">
                {service.title}
              </h2>
              <p className="mt-4 text-lead text-ink-muted">{service.summary}</p>

              <dl className="mt-8 grid grid-cols-2 border-y border-line">
                <div className="py-5 pr-4">
                  <dt className="text-sm text-ink-muted">À partir de</dt>
                  <dd className="tabular mt-1 font-display text-2xl text-ink">
                    {formatEuro(service.fromPrice)}
                    {service.billing === "monthly" && <span className="text-base text-ink-muted"> / mois</span>}
                  </dd>
                </div>
                <div className="border-l border-line py-5 pl-5">
                  <dt className="text-sm text-ink-muted">Délai indicatif</dt>
                  <dd className="mt-1 font-display text-2xl text-ink">{service.leadTime}</dd>
                </div>
              </dl>

              <Link
                href={`/devis?type=${service.id}`}
                className="group mt-8 inline-flex min-h-tap items-center gap-2 font-semibold text-primary"
              >
                <span className="underline decoration-primary/30 underline-offset-[6px] transition-colors group-hover:decoration-primary">
                  Estimer ce projet
                </span>
                <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="space-y-4">
              <section aria-label="Pour qui ?" className="rounded-lg border border-line bg-surface-2 p-6 sm:p-8">
                <h3 className="font-sans text-sm font-semibold tracking-wide text-ink-muted uppercase">Pour qui ?</h3>
                <ul className="mt-4 space-y-3">
                  {service.forWho.map((item) => (
                    <li key={item} className="flex gap-3 text-ink">
                      <span aria-hidden="true" className="mt-2.5 h-px w-4 shrink-0 bg-ink-subtle" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
              <section
                aria-label="Ce que vous obtenez"
                className="rounded-lg border border-line bg-surface p-6 shadow-xs sm:p-8"
              >
                <h3 className="font-sans text-sm font-semibold tracking-wide text-ink-muted uppercase">
                  Ce que vous obtenez
                </h3>
                <ul className="mt-4 space-y-3">
                  {service.youGet.map((item) => (
                    <li key={item} className="flex gap-3 text-ink">
                      <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </article>
        ))}
      </Container>

      <Section tone="muted" labelledBy="included-title">
        <SectionHeader
          id="included-title"
          eyebrow="Toujours inclus"
          title="Les bases, sans supplément"
          intro="Quelle que soit la formule, votre site respecte ces standards."
        />
        <ul className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {includedEverywhere.map((item) => (
            <li key={item.title} className="border-t border-line-strong/30 pt-5">
              <h3 className="font-sans text-base font-semibold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-ink-muted">{item.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBanner
        title="Un projet en tête ?"
        text="Répondez à quelques questions simples : vous voyez tout de suite une fourchette de prix, puis je vous envoie un devis ferme sous 48 h."
      />
    </>
  );
}
