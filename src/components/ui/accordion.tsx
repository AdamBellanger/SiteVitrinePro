import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AccordionItem = { question: string; answer: ReactNode };

/**
 * Accordéon basé sur <details>/<summary> natifs : accessible au clavier
 * et aux lecteurs d'écran sans une ligne de JavaScript.
 * `name` regroupe les éléments : un seul ouvert à la fois (navigateurs récents).
 */
export function Accordion({ items, name, className }: { items: AccordionItem[]; name: string; className?: string }) {
  return (
    <div className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((item) => (
        <details key={item.question} name={name} className="group">
          <summary
            className={cn(
              "flex min-h-tap cursor-pointer list-none items-center justify-between gap-6 py-5 text-left",
              "font-semibold text-ink transition-colors hover:text-primary [&::-webkit-details-marker]:hidden",
            )}
          >
            <span>{item.question}</span>
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-ink-muted transition-transform duration-300 ease-out-soft group-open:rotate-45 group-open:border-primary group-open:text-primary"
            >
              <Plus className="size-4" />
            </span>
          </summary>
          <div className="pr-12 pb-6 text-ink-muted">{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
