import Link from "next/link";
import { Accordion } from "@/components/ui/accordion";
import { Section, SectionHeader } from "@/components/ui/layout";
import { homeFaq } from "@/content/faq";

export function FaqSection() {
  return (
    <Section tone="muted" labelledBy="faq-title">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div>
          <SectionHeader
            id="faq-title"
            eyebrow="Questions fréquentes"
            title="Les réponses, sans détour"
            intro={
              <>
                Une autre question ?{" "}
                <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">
                  Écrivez-moi
                </Link>
                , je réponds personnellement.
              </>
            }
          />
        </div>
        <Accordion name="faq-accueil" items={homeFaq} />
      </div>
    </Section>
  );
}
