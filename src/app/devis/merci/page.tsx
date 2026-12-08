import type { Metadata } from "next";
import { QuoteConfirmation } from "@/components/quote/quote-confirmation";
import { Container } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Demande de devis envoyée",
  robots: { index: false },
};

export default function MerciPage() {
  return (
    <Container className="py-section">
      <QuoteConfirmation />
    </Container>
  );
}
