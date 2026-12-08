import { showDrafts } from "@/lib/drafts";

/**
 * Réalisations — ajoutez vos projets ici.
 *
 * - `draft: true` → projet d'exemple ({{À COMPLÉTER}}) : visible en développement,
 *   JAMAIS affiché en production. Remplacez-le par un vrai projet puis passez draft à false.
 * - `image` : déposez la capture dans /public/projects/ (format 16:10, ~1600×1000, .webp ou .jpg).
 *   Laissez null pour afficher un visuel neutre.
 * - Aucun chiffre inventé : `result` ne doit contenir que des résultats réels et vérifiables.
 */
export type Project = {
  slug: string;
  title: string;
  client: string;
  sector: string;
  year: string;
  context: string;
  solution: string;
  result: string;
  stack: string[];
  image: { src: string; alt: string } | null;
  url?: string;
  featured: boolean;
  draft: boolean;
};

const allProjects: Project[] = [
  {
    slug: "ce-site",
    title: "Ce site et son configurateur de devis",
    client: "Projet personnel",
    sector: "Indépendant",
    year: "2026",
    context:
      "Je voulais qu'un artisan ou un commerçant puisse savoir combien coûte son projet sans prendre rendez-vous ni lire de jargon.",
    solution:
      "Un site rapide et accessible, avec un configurateur qui donne une fourchette de prix en direct et génère un devis PDF numéroté.",
    result:
      "Une estimation en moins de 2 minutes, un devis PDF envoyé automatiquement, et un espace d'administration pour suivre chaque demande.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "Docker"],
    image: null,
    featured: true,
    draft: false,
  },
  {
    slug: "exemple-artisan",
    title: "{{À COMPLÉTER}} Site vitrine d'un artisan",
    client: "{{À COMPLÉTER}} Nom du client (avec son accord)",
    sector: "Artisanat",
    year: "{{À COMPLÉTER}}",
    context: "{{À COMPLÉTER}} Situation de départ du client, en une ou deux phrases.",
    solution: "{{À COMPLÉTER}} Ce que vous avez mis en place.",
    result: "{{À COMPLÉTER}} Résultat réel et vérifiable (pas de chiffre inventé).",
    stack: ["Next.js", "Tailwind CSS"],
    image: null,
    featured: true,
    draft: true,
  },
  {
    slug: "exemple-boutique",
    title: "{{À COMPLÉTER}} Boutique en ligne d'un commerçant",
    client: "{{À COMPLÉTER}} Nom du client (avec son accord)",
    sector: "Commerce",
    year: "{{À COMPLÉTER}}",
    context: "{{À COMPLÉTER}} Situation de départ.",
    solution: "{{À COMPLÉTER}} Ce que vous avez mis en place.",
    result: "{{À COMPLÉTER}} Résultat réel.",
    stack: ["Next.js", "Stripe", "Prisma"],
    image: null,
    featured: true,
    draft: true,
  },
];

export const projects = allProjects.filter((p) => showDrafts || !p.draft);
export const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
