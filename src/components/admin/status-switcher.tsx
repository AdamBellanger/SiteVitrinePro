"use client";

import { Check } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { setQuoteStatus } from "@/app/admin/actions";
import { quoteStatuses } from "@/lib/quote/status";
import { cn } from "@/lib/utils";

/** Change le statut d'un devis en un clic (affichage immédiat, enregistrement en arrière-plan). */
export function StatusSwitcher({ id, status }: { id: string; status: string }) {
  const [optimistic, setOptimistic] = useOptimistic(status);
  const [pending, startTransition] = useTransition();

  return (
    <fieldset disabled={pending} className="min-w-0">
      <legend className="text-sm font-semibold text-ink">Statut</legend>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {quoteStatuses.map((s) => {
          const active = optimistic === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              title={s.hint}
              onClick={() =>
                startTransition(async () => {
                  setOptimistic(s.id);
                  const fd = new FormData();
                  fd.set("id", id);
                  fd.set("status", s.id);
                  await setQuoteStatus(fd);
                })
              }
              className={cn(
                "inline-flex min-h-tap items-center justify-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors",
                active ? "border-ink bg-ink text-paper" : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {active && <Check aria-hidden="true" className="size-4" />}
              {s.label}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-ink-muted">
        {pending ? "Enregistrement…" : quoteStatuses.find((s) => s.id === optimistic)?.hint}
      </p>
    </fieldset>
  );
}
