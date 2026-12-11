import type { Metadata } from "next";
import Image from "next/image";
import { CtaBanner } from "@/components/cta-banner";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/card";
import { Section, SectionHeader } from "@/components/ui/layout";
import { intro, photo, skills, story, values, workingWay } from "@/content/about";
import { site } from "@/content/site";
import { showDrafts } from "@/lib/drafts";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "À propos : Adam Bellanger, développeur web freelance",
  description:
    `Développeur web freelance basé à ${site.location.city}. Mon parcours, ma façon de travailler et ce qui compte pour moi.`,
  path: "/a-propos",
});

/** Masque les {{À COMPLÉTER : …}} en production, les surligne en développement. */
function Paragraph({ text }: { text: string }) {
  const parts = text.split(/(\{\{À COMPLÉTER[^}]*\}\})/);
  return (
    <p>
      {parts.map((part, i) =>
        part.startsWith("{{") ? (
          showDrafts ? (
            <mark key={i} className="rounded bg-warning-soft px-1 text-warning">
              {part}
            </mark>
          ) : null
        ) : (
          part
        ),
      )}
    </p>
  );
}

function Portrait() {
  return (
    <figure className="lg:sticky lg:top-28">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-surface-2">
        {photo ? (
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 2200px) 560px, (min-width: 1024px) 420px, 100vw" className="object-cover" priority />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
            <span aria-hidden="true" className="font-display text-[7rem] leading-none text-ink/80">
              ab
            </span>
            {showDrafts && (
              <span className="rounded bg-warning-soft px-2 py-1 text-sm font-semibold text-warning">
                {"{{À COMPLÉTER}}"} photo : src/content/about.ts
              </span>
            )}
          </div>
        )}
      </div>
      <figcaption className="mt-4 flex items-center justify-between text-sm text-ink-muted">
        <span className="font-semibold text-ink">{site.name}</span>
        <span>
          {site.location.city}, {site.location.region}
        </span>
      </figcaption>
    </figure>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHeader crumb="À propos" eyebrow="À propos" title="Bonjour, moi c'est Adam." intro={intro} />

      <Section labelledBy="parcours-title">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.3fr] lg:gap-20">
          <Portrait />
          <div>
            <h2 id="parcours-title" className="text-h2">
              Mon parcours
            </h2>
            <div className="prose-site mt-6 text-lead">
              {story.map((p) => (
                <Paragraph key={p.slice(0, 32)} text={p} />
              ))}
            </div>

            <h2 className="mt-16 text-h3">Ce que je maîtrise</h2>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {skills.map((s) => (
                <div key={s.group} className="grid gap-3 py-5 sm:grid-cols-[12rem_1fr]">
                  <dt className="font-semibold text-ink">{s.group}</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {s.items.map((item) => (
                      <Badge key={item} className="text-sm">
                        {item}
                      </Badge>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section tone="muted" labelledBy="valeurs-title">
        <SectionHeader id="valeurs-title" eyebrow="Ce qui compte pour moi" title="Quatre engagements" />
        <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <li key={v.title} className="border-t border-line-strong/30 pt-5">
              <span aria-hidden="true" className="tabular font-display text-sm text-ink-subtle">
                0{i + 1}
              </span>
              <h3 className="mt-2 text-h3">{v.title}</h3>
              <p className="mt-2 text-ink-muted">{v.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="travail-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <SectionHeader
            id="travail-title"
            eyebrow="Ma façon de travailler"
            title="Avec moi, vous n'êtes jamais dans le flou"
          />
          <ul className="divide-y divide-line border-y border-line">
            {workingWay.map((w) => (
              <li key={w.title} className="grid gap-1 py-6 sm:grid-cols-[14rem_1fr] sm:gap-6">
                <h3 className="font-sans text-base font-semibold text-ink">{w.title}</h3>
                <p className="text-ink-muted">{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <CtaBanner title="On travaille ensemble ?" />
    </>
  );
}
