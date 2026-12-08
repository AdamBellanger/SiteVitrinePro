import { TODO } from "@/content/site";

/**
 * Affiche une valeur, ou la surligne si elle vaut encore « {{À COMPLÉTER}} ».
 * Volontairement visible partout (y compris en production) pour les pages juridiques :
 * une mention légale manquante doit sauter aux yeux avant la mise en ligne.
 */
export function Fill({ value, hint }: { value: string | null | undefined; hint?: string }) {
  if (value && value !== TODO && !value.includes(TODO)) return <>{value}</>;
  return (
    <mark className="rounded bg-warning-soft px-1 py-0.5 font-semibold text-warning">
      {TODO}
      {hint && <span className="font-normal"> {hint}</span>}
    </mark>
  );
}
