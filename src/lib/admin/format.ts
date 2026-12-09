/** Formats de date de l'espace admin (heure de Paris) */
const short = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });
const withTime = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export const formatShortDate = (d: Date) => short.format(d);
export const formatDateTime = (d: Date) => withTime.format(d);
/** Date dépassée (appelé hors rendu pur : page dynamique, lue à chaque requête) */
export const isPast = (d: Date) => d.getTime() < Date.now();
