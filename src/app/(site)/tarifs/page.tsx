import { Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaBanner } from "@/components/cta-banner";
import { PageHeader } from "@/components/page-header";
import { ProcessSteps } from "@/components/process-steps";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/card";
import { Section, SectionHeader } from "@/components/ui/layout";
import { pricingConfig as p, type ProjectTypeId } from "@/config/pricing.config";
import { site } from "@/content/site";
import { included, notIncluded, paymentTerms, tarifsFaq } from "@/content/tarifs";
import { formatEuro } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Tarifs et méthode : prix d'un site internet, sans surprise",
  description:
    "Combien coûte un site internet ? Prix de départ, options, ce qui est inclus ou non, acompte et modalités de paiement : tout est affiché, en toute transparence.",
  path: "/tarifs",
});

const typeLabel = Object.fromEntries(p.projectTypes.map((t) => [t.id, t.label])) as Record<ProjectTypeId, string>;
const oneOffOptions = p.features.filter((f) => !f.appliesTo.includes("maintenance"));
const monthlyOptions = p.features.filter((f) => f.appliesTo.includes("maintenance"));

function PriceRow({ label, help, price, suffix, tags }: { label: string; help?: string; price: string; suffix?: string; tags?: string[] }) {
  return (
    <li className="grid gap-x-6 gap-y-1 border-b border-line py-5 sm:grid-cols-[1fr_auto]">
      <div>
        <p className="font-semibold text-ink">{label}</p>
        {help && <p className="mt-1 text-[0.95rem] text-ink-muted">{help}</p>}
        {tags && tags.length > 0 && (
          <p className="mt-2.5 flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </p>
        )}
      </div>
      <p className="tabular font-display text-xl text-ink sm:text-right">
        {price}
        {suffix && <span className="font-sans text-sm text-ink-muted"> {suffix}</span>}
      </p>
    </li>
  );
}

export default function TarifsPage() {
  const deposit = Math.round(p.depositRate * 100);

  return (
    <>
      <PageHeader
        crumb="Tarifs & méthode"
        eyebrow="Tarifs & méthode"
        title="Des prix clairs, avant de commencer"
        intro={`Tout est affiché : prix de départ, options, ce qui est inclus et ce qui ne l'est pas. Le devis ferme suit sous ${site.promises.responseTime}, et ce qui n'y est pas écrit ne vous sera pas facturé.`}
      />

      <Section labelledBy="formules-title">
        <SectionHeader id="formules-title" eyebrow="Les formules" title="Prix de départ" intro="Le prix final dépend des options choisies. Les montants sont ceux que vous payez : pas de TVA en plus." />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {p.projectTypes.map((t) => (
            <li key={t.id} className="flex flex-col rounded-lg border border-line bg-surface p-6 shadow-xs">
              <h3 className="font-sans text-base font-semibold text-ink">{t.label}</h3>
              <p className="mt-1 flex-1 text-[0.95rem] text-ink-muted">{t.description}</p>
              <p className="mt-6 text-sm text-ink-muted">À partir de</p>
              <p className="tabular font-display text-[2rem] leading-tight text-ink">
                {formatEuro(t.base)}
                {t.billing === "monthly" && <span className="font-sans text-base text-ink-muted"> / mois</span>}
              </p>
              <p className="mt-4 border-t border-line pt-4 text-sm text-ink-muted">
                Délai : <span className="text-ink">{t.leadTime}</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-ink-muted">
          Le détail de chaque formule est sur la page{" "}
          <Link href="/services" className="font-semibold text-primary underline underline-offset-4">
            Services
          </Link>
          .
        </p>
      </Section>

      <Section tone="muted" labelledBy="options-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <SectionHeader
            id="options-title"
            eyebrow="Les options"
            title="Ajoutez seulement ce dont vous avez besoin"
            intro="Chaque option a un prix fixe. Le configurateur les additionne pour vous."
            className="lg:sticky lg:top-28 lg:self-start"
          />
          <div>
            <h3 className="font-sans text-sm font-semibold tracking-wide text-ink-muted uppercase">Fonctionnalités</h3>
            <ul className="mt-2 border-t border-line">
              {oneOffOptions.map((f) => (
                <PriceRow
                  key={f.id}
                  label={f.label}
                  help={f.help}
                  price={`+ ${formatEuro(f.price)}`}
                  tags={f.appliesTo.map((id) => typeLabel[id])}
                />
              ))}
            </ul>

            <h3 className="mt-14 font-sans text-sm font-semibold tracking-wide text-ink-muted uppercase">
              Contenu & design
            </h3>
            <ul className="mt-2 border-t border-line">
              {[...p.content.logo, ...p.content.texts, ...p.content.photos]
                .filter((c) => c.price > 0)
                .map((c) => (
                  <PriceRow key={c.label} label={c.label} help={c.help} price={`+ ${formatEuro(c.price)}`} />
                ))}
            </ul>

            <h3 className="mt-14 font-sans text-sm font-semibold tracking-wide text-ink-muted uppercase">
              Maintenance : options mensuelles
            </h3>
            <ul className="mt-2 border-t border-line">
              {monthlyOptions.map((f) => (
                <PriceRow key={f.id} label={f.label} help={f.help} price={`+ ${formatEuro(f.price)}`} suffix="/ mois" />
              ))}
            </ul>

            <h3 className="mt-14 font-sans text-sm font-semibold tracking-wide text-ink-muted uppercase">Délais</h3>
            <ul className="mt-2 border-t border-line">
              {p.deadlines.map((d) => (
                <PriceRow
                  key={d.id}
                  label={d.label}
                  help={d.help}
                  price={d.multiplier === 1 ? "Sans supplément" : `+ ${Math.round((d.multiplier - 1) * 100)} %`}
                />
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section labelledBy="inclus-title">
        <SectionHeader id="inclus-title" eyebrow="Transparence" title="Ce qui est inclus, et ce qui ne l'est pas" />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface p-6 shadow-xs sm:p-8">
            <h3 className="font-sans text-base font-semibold text-ink">Toujours inclus</h3>
            <ul className="mt-5 space-y-3.5">
              {included.map((item) => (
                <li key={item} className="flex gap-3 text-ink">
                  <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-surface-2 p-6 sm:p-8">
            <h3 className="font-sans text-base font-semibold text-ink">Non inclus (et pourquoi)</h3>
            <ul className="mt-5 space-y-3.5">
              {notIncluded.map((item) => (
                <li key={item.label} className="flex gap-3">
                  <Minus aria-hidden="true" className="mt-1 size-4 shrink-0 text-ink-subtle" />
                  <span>
                    <span className="font-medium text-ink">{item.label}.</span>{" "}
                    <span className="text-ink-muted">{item.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="muted" labelledBy="paiement-title">
        <SectionHeader
          id="paiement-title"
          eyebrow="Paiement"
          title="Un acompte, puis le solde à la livraison"
          intro={`${deposit} % à la signature, le reste quand votre site est en ligne. Simple et sécurisant pour vous comme pour moi.`}
        />
        <ul className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {paymentTerms.map((term) => (
            <li key={term.title} className="border-t border-line-strong/30 pt-5">
              <h3 className="font-sans text-base font-semibold text-ink">{term.title}</h3>
              <p className="mt-1.5 text-ink-muted">{term.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-prose text-sm text-ink-muted">
          Retouches : {p.includedRevisions} séries incluses à chaque étape. Au-delà, ou pour toute demande nouvelle :{" "}
          {formatEuro(p.hourlyRate)} / h, toujours annoncé avant. Devis valable {p.quoteValidityDays} jours.{" "}
          {site.legal.vatMention}. Conditions complètes dans les{" "}
          <Link href="/cgv" className="font-semibold text-primary underline underline-offset-4">
            CGV
          </Link>
          .
        </p>
      </Section>

      <Section labelledBy="methode-title">
        <SectionHeader
          id="methode-title"
          eyebrow="Méthode"
          title="Comment se déroule un projet"
          intro="Vous savez toujours où en est votre projet et ce qui vient ensuite."
        />
        <ProcessSteps />
      </Section>

      <Section tone="muted" labelledBy="faq-tarifs-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <SectionHeader id="faq-tarifs-title" eyebrow="Questions fréquentes" title="Les prix, sans détour" />
          <Accordion name="faq-tarifs" items={tarifsFaq} />
        </div>
      </Section>

      <CtaBanner title="Combien coûterait votre projet ?" />
    </>
  );
}
