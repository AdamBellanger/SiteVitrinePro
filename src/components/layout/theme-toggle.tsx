import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Bouton clair / sombre, volontairement sans React côté navigateur : le clic est géré par le
 * script de <head> (src/app/layout.tsx), et l'icône comme le libellé suivent data-theme en CSS.
 * Il marche donc dès l'affichage, même avant le chargement du JavaScript de la page (sinon le
 * premier clic était perdu et le bouton restait vide quelques instants).
 */
export function ThemeToggle({ className }: { className?: string }) {
  return (
    <button
      type="button"
      data-theme-toggle=""
      className={cn(
        "grid size-tap place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-line-strong/50",
        className,
      )}
    >
      <span className="sr-only dark:hidden">Passer en mode sombre</span>
      <span className="sr-only hidden dark:inline">Passer en mode clair</span>
      <Moon aria-hidden="true" className="size-[1.1rem] dark:hidden" />
      <Sun aria-hidden="true" className="hidden size-[1.1rem] dark:block" />
    </button>
  );
}
