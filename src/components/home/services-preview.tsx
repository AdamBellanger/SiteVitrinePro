import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ServiceIcon } from "@/components/service-icon";
import { IconTile } from "@/components/ui/card";
import { Section, SectionHeader } from "@/components/ui/layout";
import { services } from "@/content/services";
import { formatEuro } from "@/lib/utils";

export function ServicesPreview() {
  return (
    <Section labelledBy="services-title">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeader
          id="services-title"
          eyebrow="Services"
          title="Du site vitrine à l'application sur mesure"
          intro="Un seul interlocuteur pour créer votre site, le faire évoluer et s'en occuper au quotidien."
        />
        <Link
          href="/services"
          className="inline-flex min-h-tap shrink-0 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
        >
          Détail des services
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <li key={service.id} className="reveal">
            <Link
              href={`/services#${service.id}`}
              className="group flex h-full flex-col rounded-lg border border-line bg-surface p-6 shadow-xs transition-[box-shadow,border-color,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-line-strong/40 hover:shadow-md"
            >
              <IconTile>
                <ServiceIcon name={service.icon} />
              </IconTile>
              <h3 className="mt-5 font-display text-h3 text-ink">{service.title}</h3>
              <p className="mt-2 flex-1 text-[0.975rem] text-ink-muted">{service.summary}</p>
              <p className="mt-6 flex items-center justify-between border-t border-line pt-4 text-sm">
                <span className="text-ink-muted">
                  À partir de{" "}
                  <strong className="tabular font-semibold text-ink">
                    {formatEuro(service.fromPrice)}
                    {service.billing === "monthly" && " / mois"}
                  </strong>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 text-ink-subtle transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary"
                />
              </p>
            </Link>
          </li>
        ))}
        <li className="reveal">
          <Link
            href="/devis"
            className="group flex h-full flex-col justify-between rounded-lg border border-dashed border-line-strong/50 p-6 transition-colors duration-300 hover:border-primary hover:bg-surface"
          >
            <div>
              <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Vous hésitez ?</p>
              <p className="mt-3 font-display text-h3 text-ink">Décrivez votre projet, je vous oriente vers la bonne formule.</p>
            </div>
            <p className="mt-8 flex items-center justify-between border-t border-line pt-4 text-sm font-semibold text-primary">
              Estimer mon projet
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </p>
          </Link>
        </li>
      </ul>
    </Section>
  );
}
