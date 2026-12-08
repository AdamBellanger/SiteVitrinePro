import { Mail, MapPin, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Container } from "@/components/ui/layout";
import { legalNav, mainNav, primaryCta } from "@/content/navigation";
import { site, socialLinks } from "@/content/site";
import { Logo } from "./logo";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const linkClass =
  "inline-flex min-h-tap items-center text-ink-inverse-muted transition-colors hover:text-ink-inverse sm:min-h-9";

export function SiteFooter() {
  return (
    <footer data-surface="inverse" className="bg-ink-block text-ink-inverse">
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="max-w-xs">
          <Logo inverse />
          <p className="mt-5 text-sm leading-relaxed text-ink-inverse-muted">
            Développeur web indépendant, basé à {site.location.city}. Je travaille avec
            des clients partout en France, directement, du premier échange à la mise en ligne.
          </p>
        </div>

        <nav aria-label="Pages du site">
          <h2 className="font-sans text-sm font-semibold tracking-wide text-ink-inverse">Le site</h2>
          <ul className="mt-3">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={primaryCta.href} className={linkClass}>
                Devis en ligne
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Informations légales">
          <h2 className="font-sans text-sm font-semibold tracking-wide text-ink-inverse">Informations</h2>
          <ul className="mt-3">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-sm font-semibold tracking-wide text-ink-inverse">Me contacter</h2>
          <ul className="mt-3 space-y-1 text-sm">
            <li>
              <a href={`mailto:${site.contact.email}`} className={`${linkClass} gap-2.5`}>
                <Mail aria-hidden="true" className="size-4" />
                {site.contact.email}
              </a>
            </li>
            {site.contact.phone && (
              <li>
                <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className={`${linkClass} gap-2.5`}>
                  <Phone aria-hidden="true" className="size-4" />
                  {site.contact.phone}
                </a>
              </li>
            )}
            <li className="flex items-start gap-2.5 pt-2 text-ink-inverse-muted">
              <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
              <span>
                Partout en France, à distance
                <br />
                Sur place à {site.location.city} et en {site.location.region}
              </span>
            </li>
          </ul>
          {socialLinks.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-5 text-sm" aria-label="Ailleurs sur le web">
              {socialLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className={`${linkClass} underline-offset-4 hover:underline`}>
                    {l.label}
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-ink-inverse-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear /> {site.name} · {site.legal.status}
          </p>
          <p>{site.legal.vatMention}</p>
        </Container>
      </div>
    </footer>
  );
}
