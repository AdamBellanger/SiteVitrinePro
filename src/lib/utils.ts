import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Déclare les tailles de texte du design system pour qu'elles ne soient pas prises pour des couleurs. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "h1", "h2", "h3", "lead"],
    },
  },
});

/** Fusionne des classes Tailwind sans conflits (ex. "px-4" puis "px-6" → "px-6"). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const NARROW_NBSP = / /g;
const NBSP = " ";

/**
 * 1250 → « 1 250 € »
 * Intl utilise l'espace fine insécable (U+202F), absente de certaines polices :
 * on la remplace par une espace insécable classique (U+00A0), toujours rendue.
 */
export function formatEuro(value: number) {
  return euro.format(value).replace(NARROW_NBSP, NBSP);
}
