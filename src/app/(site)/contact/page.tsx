import { ArrowRight, Clock, Globe, Mail, MapPin, Phone } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/layout";
import { primaryCta } from "@/content/navigation";
import { site, socialLinks } from "@/content/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    `Une question sur votre projet de site internet ? Écrivez-moi, je vous réponds personnellement ${site.promises.responseTimeLong}. Partout en France, à distance.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHeader
        crumb="Contact"
        eyebrow="Contact"
        title="Parlons de votre projet"
        intro={`Une question, un besoin, un doute ? Écrivez-moi : c'est moi qui vous réponds, ${site.promises.responseTimeLong}.`}
      />

      <Container className="grid gap-14 py-section lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <aside className="space-y-10" aria-label="Coordonnées">
          <ul className="space-y-6">
            <li className="flex gap-4">
              <Mail aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm text-ink-muted">E-mail</p>
                <a
                  href={`mailto:${site.contact.email}`}
                  className="inline-flex min-h-tap items-center font-semibold break-all text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink sm:min-h-0"
                >
                  {site.contact.email}
                </a>
              </div>
            </li>
            {site.contact.phone && (
              <li className="flex gap-4">
                <Phone aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm text-ink-muted">Téléphone</p>
                  <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="font-semibold text-ink">
                    {site.contact.phone}
                  </a>
                </div>
              </li>
            )}
            <li className="flex gap-4">
              <Clock aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm text-ink-muted">Délai de réponse</p>
                <p className="font-semibold text-ink">{site.promises.responseTimeLong}</p>
                <p className="text-sm text-ink-muted">{site.contact.hours}</p>
              </div>
            </li>
            <li className="flex gap-4">
              <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm text-ink-muted">Zone d&apos;intervention</p>
                <ul className="font-semibold text-ink">
                  {site.location.area.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </li>
            {socialLinks.length > 0 && (
              <li className="flex gap-4">
                <Globe aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm text-ink-muted">Ailleurs sur le web</p>
                  <ul className="flex flex-wrap gap-x-5">
                    {socialLinks.map((l) => (
                      <li key={l.label}>
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-tap items-center font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                        >
                          {l.label}
                          <span className="sr-only"> (nouvel onglet)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            )}
          </ul>

          <div className="rounded-lg border border-line bg-surface-2 p-6">
            <p className="font-display text-xl leading-snug text-ink">Vous avez déjà un projet précis ?</p>
            <p className="mt-2 text-[0.95rem] text-ink-muted">
              Le configurateur est plus rapide : en 2 minutes, vous obtenez une fourchette de prix et je reçois tous les
              détails utiles.
            </p>
            <Link href={primaryCta.href} className="group mt-4 inline-flex min-h-tap items-center gap-2 font-semibold text-primary">
              {primaryCta.label}
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </aside>

        <section aria-labelledby="form-title" className="rounded-xl border border-line bg-surface p-6 shadow-sm sm:p-10">
          <h2 id="form-title" className="text-h3">
            Envoyer un message
          </h2>
          <p className="mt-2 mb-8 text-ink-muted">Tous les champs sont obligatoires.</p>
          <ContactForm responseTime={site.promises.responseTimeLong} />
        </section>
      </Container>
    </>
  );
}
