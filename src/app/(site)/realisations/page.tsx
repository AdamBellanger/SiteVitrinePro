import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CtaBanner } from "@/components/cta-banner";
import { PageHeader } from "@/components/page-header";
import { ProjectCard } from "@/components/project-card";
import { Container } from "@/components/ui/layout";
import { projects } from "@/content/projects";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Réalisations : sites et applications web",
  description:
    "Projets réalisés : contexte, solution mise en place et résultat obtenu, avec les technologies utilisées.",
  path: "/realisations",
});

export default function RealisationsPage() {
  return (
    <>
      <PageHeader
        crumb="Réalisations"
        eyebrow="Réalisations"
        title="Des projets concrets, expliqués simplement"
        intro="Pour chaque projet : la situation de départ, ce que j'ai mis en place et le résultat obtenu. Uniquement des projets réels."
      />

      <Container className="py-section">
        <ul className={cn("grid gap-6", projects.length >= 2 && "md:grid-cols-2", projects.length >= 3 && "lg:grid-cols-3")}>
          {projects.map((project, i) => (
            <li key={project.slug}>
              <ProjectCard project={project} headingLevel="h2" layout={projects.length === 1 ? "wide" : "stacked"} eager={i < 3} />
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-prose text-ink-muted">
          Vous aimeriez voir un projet proche du vôtre, ou une démonstration en visio ? Demandez-le-moi, je vous montre
          volontiers ce que j&apos;ai déjà construit.
        </p>
      </Container>

      <CtaBanner title="Le prochain projet, c'est le vôtre ?" />
    </>
  );
}
