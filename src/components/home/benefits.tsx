import { Euro, Gauge, Handshake, type LucideIcon } from "lucide-react";
import { IconTile } from "@/components/ui/card";
import { Section, SectionHeader } from "@/components/ui/layout";
import { benefits } from "@/content/home";

const icons: Record<(typeof benefits)[number]["icon"], LucideIcon> = {
  euro: Euro,
  handshake: Handshake,
  gauge: Gauge,
};

export function Benefits() {
  return (
    <Section tone="muted" labelledBy="benefits-title">
      <SectionHeader
        id="benefits-title"
        eyebrow="Pourquoi travailler avec moi"
        title="Ce que vous y gagnez, concrètement"
      />
      <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
        {benefits.map((b, i) => {
          const Icon = icons[b.icon];
          return (
            <li key={b.title} className="reveal relative md:pr-4">
              <span aria-hidden="true" className="font-display text-sm text-ink-subtle tabular">
                0{i + 1}
              </span>
              <IconTile className="mt-3">
                <Icon />
              </IconTile>
              <h3 className="mt-5 text-h3">{b.title}</h3>
              <p className="mt-3 text-ink-muted">{b.text}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
