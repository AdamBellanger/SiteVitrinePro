/** Statuts d'un devis, dans l'ordre du cycle de vie (utilisés par l'espace admin). */
export const quoteStatuses = [
  { id: "nouveau", label: "Nouveau" },
  { id: "envoye", label: "Envoyé" },
  { id: "accepte", label: "Accepté" },
  { id: "refuse", label: "Refusé" },
] as const;

export type QuoteStatus = (typeof quoteStatuses)[number]["id"];

export function isQuoteStatus(value: string): value is QuoteStatus {
  return quoteStatuses.some((s) => s.id === value);
}

export function quoteStatusLabel(value: string) {
  return quoteStatuses.find((s) => s.id === value)?.label ?? value;
}
