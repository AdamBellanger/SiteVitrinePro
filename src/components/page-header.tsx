import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container, Eyebrow } from "@/components/ui/layout";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  /** Libellé de la page dans le fil d'Ariane */
  crumb: string;
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/** En-tête commun des pages intérieures : fil d'Ariane, titre, introduction. */
export function PageHeader({ crumb, eyebrow, title, intro, children, className }: PageHeaderProps) {
  return (
    <div className={cn("border-b border-line", className)}>
      <Container className="pt-8 pb-14 sm:pt-10 sm:pb-20">
        <nav aria-label="Fil d'Ariane">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
            <li>
              <Link href="/" className="inline-flex min-h-tap items-center hover:text-ink sm:min-h-6">
                Accueil
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5 text-ink-subtle" />
            </li>
            <li aria-current="page" className="text-ink">
              {crumb}
            </li>
          </ol>
        </nav>

        <div className="mt-8 max-w-3xl sm:mt-12">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className={cn("text-h1 text-ink", eyebrow && "mt-4")}>{title}</h1>
          {intro && <p className="mt-6 max-w-2xl text-lead text-ink-muted">{intro}</p>}
        </div>
        {children}
      </Container>
    </div>
  );
}
