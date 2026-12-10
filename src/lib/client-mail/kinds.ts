/** Types d'e-mails envoyés aux clients depuis l'admin (module partagé client / serveur). */
export const emailKinds = {
  reply: { label: "Message libre", short: "Message" },
  quote: { label: "Envoyer le devis", short: "Devis envoyé" },
  reminder: { label: "Relancer", short: "Relance" },
  start: { label: "Lancer le projet", short: "Démarrage" },
  content: { label: "Demander les contenus", short: "Demande de contenus" },
  progress: { label: "Point d'avancement", short: "Avancement" },
  delivery: { label: "Annoncer la mise en ligne", short: "Mise en ligne" },
  auto: { label: "Accusé de réception automatique", short: "Automatique" },
  accepted: { label: "Confirmation d'acceptation", short: "Acceptation" },
} as const;

export type EmailKind = keyof typeof emailKinds;

/** Types qu'Adam peut choisir dans le formulaire d'envoi */
export const composableKinds = ["reply", "quote", "reminder", "start", "content", "progress", "delivery"] as const;
export type ComposableKind = (typeof composableKinds)[number];

export function emailKindLabel(kind: string) {
  return emailKinds[kind as EmailKind]?.short ?? kind;
}

export type EmailTemplate = {
  kind: ComposableKind;
  label: string;
  hint: string;
  subject: string;
  body: string;
  /** Joint le devis PDF par défaut */
  attachPdf: boolean;
  /** Ajoute le bouton « Accepter le devis en ligne » */
  acceptButton: boolean;
  /** Affiche le curseur d'avancement */
  progress: boolean;
};
