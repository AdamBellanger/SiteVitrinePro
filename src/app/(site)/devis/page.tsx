import { Clock, Lock, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { QuoteWizard } from "@/components/quote/quote-wizard";
import { Container } from "@/components/ui/layout";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Devis en ligne : estimez le prix de votre site en 2 minutes",
  description:
    "Configurez votre projet de site internet en quelques clics et obtenez immédiatement une fourchette de prix. Devis ferme gratuit sous 48 h, sans engagement.",
  path: "/devis",
});

const trust = [
  { icon: Clock, text: "2 minutes" },
  { icon: Lock, text: "Gratuit et sans engagement" },
  { icon: UserRound, text: `Réponse personnelle sous ${site.promises.responseTime}` },
];

export default function DevisPage() {
  return (
    <div className="pb-section">
      <div className="border-b border-line">
        <Container className="py-8 sm:py-12">
          <h1 className="font-display text-[clamp(1.75rem,1.4rem+1.5vw,2.5rem)] leading-tight text-ink">
            Votre devis en 2 minutes
          </h1>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
            {trust.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon aria-hidden="true" className="size-4 text-primary" />
                {text}
              </li>
            ))}
          </ul>
        </Container>
      </div>
      <Container className="pt-8 sm:pt-12">
        <QuoteWizard />
      </Container>
    </div>
  );
}
