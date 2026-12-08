import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/layout";

const shortcuts = [
  { href: "/services", label: "Services" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/devis", label: "Devis en ligne" },
  { href: "/contact", label: "Contact" },
];

/** Gabarit commun des pages d'erreur (404, 500). */
export function ErrorView({
  code,
  title,
  text,
  actions,
}: {
  code: string;
  title: string;
  text: ReactNode;
  actions: ReactNode;
}) {
  return (
    <Container className="grid min-h-[70vh] items-center gap-12 py-section lg:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="text-sm font-semibold tracking-wide text-accent-strong">Erreur {code}</p>
        <h1 className="mt-4 text-h1 text-ink">{title}</h1>
        <p className="mt-5 max-w-xl text-lead text-ink-muted">{text}</p>
        <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">{actions}</div>
      </div>
      <nav aria-label="Pages utiles" className="border-t border-line pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
        <p className="text-sm text-ink-muted">Vous cherchiez peut-être :</p>
        <ul className="mt-3">
          {shortcuts.map((s) => (
            <li key={s.href} className="border-b border-line">
              <Link href={s.href} className="flex min-h-14 items-center font-display text-2xl text-ink hover:text-primary">
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
}
