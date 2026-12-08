import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/layout";

// Page provisoire : remplacée par le configurateur au jalon 3.
export const metadata: Metadata = {
  title: "Devis en ligne",
  robots: { index: false },
};

export default function DevisPage() {
  return (
    <>
      <PageHeader
        crumb="Devis en ligne"
        eyebrow="Devis en ligne"
        title="Le configurateur arrive très bientôt"
        intro="En attendant, décrivez votre projet en quelques lignes : je vous réponds avec une estimation sous 48 h ouvrées."
      />
      <Container className="py-section">
        <ButtonLink href="/contact" size="lg">
          Décrire mon projet
        </ButtonLink>
      </Container>
    </>
  );
}
