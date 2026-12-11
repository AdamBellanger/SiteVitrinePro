import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/card";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/utils";

/** Visuel neutre quand aucune capture n'est fournie : fenêtre de navigateur stylisée. */
function PlaceholderVisual({ title }: { title: string }) {
  return (
    <div aria-hidden="true" className="flex h-full flex-col bg-surface-2 p-4 sm:p-5">
      <div className="flex gap-1.5">
        <span className="size-2.5 rounded-full bg-line-strong/40" />
        <span className="size-2.5 rounded-full bg-line-strong/40" />
        <span className="size-2.5 rounded-full bg-line-strong/40" />
      </div>
      <div className="mt-4 flex flex-1 flex-col justify-end rounded-md border border-line bg-surface p-4">
        <div className="h-2 w-1/3 rounded-full bg-primary/70" />
        <p className="mt-3 line-clamp-2 font-display text-lg leading-tight text-ink">{title}</p>
        <div className="mt-3 h-1.5 w-3/4 rounded-full bg-line" />
        <div className="mt-1.5 h-1.5 w-1/2 rounded-full bg-line" />
      </div>
    </div>
  );
}

type ProjectCardProps = {
  project: Project;
  headingLevel?: "h2" | "h3";
  /** « wide » : visuel à gauche, texte à droite à partir de md (utile quand le projet est seul) */
  layout?: "stacked" | "wide";
  /** Image visible dès l'arrivée sur la page : chargée tout de suite plutôt qu'au défilement */
  eager?: boolean;
};

export function ProjectCard({ project, headingLevel = "h3", layout = "stacked", eager = false }: ProjectCardProps) {
  const Heading = headingLevel;
  const wide = layout === "wide";
  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-lg border bg-surface shadow-xs",
        wide && "md:grid md:grid-cols-[1.1fr_1fr]",
        project.draft ? "border-2 border-dashed border-accent/60" : "border-line",
      )}
    >
      <div
        className={cn(
          "relative aspect-[16/10] overflow-hidden border-b border-line",
          wide && "md:aspect-auto md:min-h-80 md:border-r md:border-b-0",
        )}
      >
        {project.image ? (
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes={wide ? "(min-width: 2200px) 800px, (min-width: 768px) 600px, 100vw" : "(min-width: 2200px) 510px, (min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"}
            className="object-cover object-top"
          />
        ) : (
          <PlaceholderVisual title={project.title} />
        )}
        {project.draft && (
          <Badge tone="accent" className="absolute top-3 right-3">
            Exemple · {"{{À COMPLÉTER}}"}
          </Badge>
        )}
      </div>

      <div className={cn("flex flex-1 flex-col p-6", wide && "md:p-8")}>
        <p className="text-sm text-ink-muted">
          {project.sector} · {project.year}
        </p>
        <Heading className="mt-1.5 font-display text-h3 text-ink">{project.title}</Heading>

        <dl className="mt-5 space-y-3 text-[0.95rem]">
          {(
            [
              ["Contexte", project.context],
              ["Solution", project.solution],
              ["Résultat", project.result],
            ] as const
          ).map(([term, value]) => (
            <div key={term}>
              <dt className="text-xs font-semibold tracking-wide text-primary uppercase">{term}</dt>
              <dd className="mt-0.5 text-ink-muted">{value}</dd>
            </div>
          ))}
        </dl>

        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-tap items-center gap-1.5 self-start font-semibold text-primary underline-offset-4 hover:underline"
          >
            Voir en ligne : {project.url.replace(/^https?:\/\//, "")}
            <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only">(nouvel onglet)</span>
          </a>
        )}

        <ul className="mt-auto flex flex-wrap gap-1.5 pt-6" aria-label="Technologies utilisées">
          {project.stack.map((tech) => (
            <li key={tech}>
              <Badge>{tech}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
