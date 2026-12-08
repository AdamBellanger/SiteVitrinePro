/**
 * Avis clients — UNIQUEMENT de vrais avis, avec l'accord écrit du client.
 * La section « Avis » est masquée tant que cette liste est vide
 * (en développement, un emplacement vide est affiché pour rappel).
 *
 * Exemple de format :
 * {
 *   quote: "Texte exact de l'avis.",
 *   author: "Prénom N.",
 *   role: "Gérant, Boulangerie X — Rouen",
 *   source: "Google", // ou "E-mail", "LinkedIn"…
 * }
 */
export type Testimonial = {
  quote: string;
  author: string;
  role: string;
  source?: string;
};

export const testimonials: Testimonial[] = [];
