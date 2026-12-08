import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { Section, SectionHeader } from "@/components/ui/layout";
import { featuredProjects } from "@/content/projects";
import { cn } from "@/lib/utils";

export function FeaturedProjects() {
  if (featuredProjects.length === 0) return null;

  return (
    <Section tone="muted" labelledBy="projects-title">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeader
          id="projects-title"
          eyebrow="Réalisations"
          title="Des projets concrets, expliqués simplement"
          intro="Pour chaque projet : la situation de départ, ce que j'ai mis en place et le résultat obtenu."
        />
        <Link
          href="/realisations"
          className="inline-flex min-h-tap shrink-0 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
        >
          Toutes les réalisations
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <ul
        className={cn(
          "mt-12 grid gap-6",
          featuredProjects.length >= 2 && "md:grid-cols-2",
          featuredProjects.length >= 3 && "lg:grid-cols-3",
        )}
      >
        {featuredProjects.map((project) => (
          <li key={project.slug} className="reveal">
            <ProjectCard project={project} layout={featuredProjects.length === 1 ? "wide" : "stacked"} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
