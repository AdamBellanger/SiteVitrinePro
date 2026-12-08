import { ProcessSteps } from "@/components/process-steps";
import { Section, SectionHeader } from "@/components/ui/layout";

export function Process() {
  return (
    <Section labelledBy="process-title">
      <SectionHeader
        id="process-title"
        eyebrow="Comment ça se passe"
        title="4 étapes, aucune surprise"
        intro="Vous savez toujours où en est votre projet et ce qui vient ensuite."
      />
      <ProcessSteps />
    </Section>
  );
}
