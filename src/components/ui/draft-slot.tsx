import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Emplacement à compléter — rendu UNIQUEMENT quand showDrafts est vrai (dev / préprod).
 * Bordure pointillée orange pour être repéré immédiatement.
 */
export function DraftSlot({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-lg border-2 border-dashed border-accent/60 bg-accent-soft/50 p-6 text-sm text-accent-strong",
        className,
      )}
    >
      <p className="font-semibold">{"{{À COMPLÉTER}}"} — visible en développement uniquement</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}
