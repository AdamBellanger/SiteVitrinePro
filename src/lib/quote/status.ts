/** Statuts d'un devis, dans l'ordre du cycle de vie (utilisés par l'espace admin). */
export const quoteStatuses = [
  { id: "nouveau", label: "Nouveau", tone: "accent", hint: "Demande reçue, pas encore traitée" },
  { id: "envoye", label: "Envoyé", tone: "primary", hint: "Devis ferme envoyé au client" },
  { id: "accepte", label: "Accepté", tone: "success", hint: "Devis signé : c'est un client" },
  { id: "refuse", label: "Refusé", tone: "neutral", hint: "Sans suite" },
] as const;

export type QuoteStatus = (typeof quoteStatuses)[number]["id"];

export function isQuoteStatus(value: string): value is QuoteStatus {
  return quoteStatuses.some((s) => s.id === value);
}

export function quoteStatusLabel(value: string) {
  return quoteStatuses.find((s) => s.id === value)?.label ?? value;
}

export function quoteStatusTone(value: string) {
  return quoteStatuses.find((s) => s.id === value)?.tone ?? "neutral";
}
