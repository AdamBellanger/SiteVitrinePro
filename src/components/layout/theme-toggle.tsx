"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/**
 * Bouton clair / sombre. Le thème est appliqué avant l'affichage par le script de
 * src/app/layout.tsx (choix enregistré, sinon réglage du système) : aucun flash au chargement.
 */
type Theme = "light" | "dark";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const getTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function ThemeToggle({ className }: { className?: string }) {
  // Côté serveur, le thème est inconnu : le bouton garde sa place sans icône jusqu'à l'hydratation
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem("theme", next);
        } catch {
          // stockage indisponible (navigation privée stricte) : le choix vaut pour cette page
        }
      }}
      className={cn(
        "grid size-tap place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-line-strong/50",
        className,
      )}
    >
      <span className="sr-only">{theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}</span>
      {theme === "dark" ? <Sun aria-hidden="true" className="size-[1.1rem]" /> : theme === "light" ? <Moon aria-hidden="true" className="size-[1.1rem]" /> : null}
    </button>
  );
}
