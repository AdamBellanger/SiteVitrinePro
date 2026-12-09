import type { ReactNode } from "react";
import { PageHeader } from "@/components/page-header";
import { Fill } from "@/components/ui/todo";
import { Container } from "@/components/ui/layout";
import { site } from "@/content/site";

export type LegalSection = { id: string; title: string; content: ReactNode };

/** Mise en page des pages juridiques : sommaire collant + texte au rythme confortable. */
export function LegalPage({
  crumb,
  title,
  intro,
  sections,
}: {
  crumb: string;
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHeader crumb={crumb} title={title} intro={intro} />
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-12 py-section lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20">
        <nav aria-label="Sommaire" className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Sommaire</p>
          <ol className="mt-3 space-y-0.5 border-l border-line text-sm">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="-ml-px flex min-h-tap items-center gap-2.5 border-l border-transparent pl-4 text-ink-muted transition-colors hover:border-ink hover:text-ink lg:min-h-9"
                >
                  <span className="tabular text-xs text-ink-subtle">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="prose-site break-words">
          {sections.map((s, i) => (
            <section key={s.id} aria-labelledby={s.id} className={i === 0 ? "" : "pt-2"}>
              <h2 id={s.id} className={i === 0 ? "!mt-0" : undefined}>
                {s.title}
              </h2>
              {s.content}
            </section>
          ))}
          <p className="!mt-14 border-t border-line pt-6 text-sm">
            Dernière mise à jour : <Fill value={site.legal.updatedAt} />
          </p>
        </div>
      </Container>
    </>
  );
}
