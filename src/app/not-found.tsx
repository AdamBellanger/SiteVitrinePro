import type { Metadata } from "next";
import { ErrorView } from "@/components/error-view";
import { SiteChrome } from "@/components/layout/site-chrome";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

export default function NotFound() {
  // Rendue directement sous le layout racine (URL inconnue) : on remet l'habillage du site
  return (
    <SiteChrome>
      <ErrorView
        code="404"
        title="Cette page n'existe pas, ou plus."
        text="Le lien est peut-être incomplet, ou la page a été déplacée. Pas d'inquiétude : tout le reste est à portée de clic."
        actions={<ButtonLink href="/" size="lg">Retour à l&apos;accueil</ButtonLink>}
      />
    </SiteChrome>
  );
}
