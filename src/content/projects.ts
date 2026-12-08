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
    slug: "teledesk",
    title: "TéléDesk, un outil métier qui supprime la double saisie",
    client: "Socacom (mon entreprise d'alternance)",
    sector: "Télécoms & réseaux",
    year: "2026",
    context:
      "À chaque nouveau client, l'équipe recopiait à la main tout son matériel (postes, lignes, liens fibre, caméras) depuis des fichiers Excel vers son logiciel de gestion. C'était long, répétitif et source d'erreurs.",
    solution:
      "Un logiciel simple : on dépose le fichier Excel, on choisit le client, et tout est importé automatiquement, sans doublon. Un mode test permet de vérifier avant d'enregistrer quoi que ce soit.",
    result:
      "Utilisé en interne par l'équipe, livré sous forme d'un programme Windows qui s'ouvre en double-clic, sans installation.",
    stack: ["Python", "React", "Tailwind CSS"],
    image: { src: "/projects/teledesk.webp", alt: "Fenêtre de TéléDesk : zone de dépôt du fichier Excel, choix du client et compteurs d'import" },
    featured: true,
    draft: false,
  },
  {
    slug: "qr-drop",
    title: "QR Drop, partager un fichier avec un simple QR code",
    client: "Projet personnel, en ligne",
    sector: "Outil en ligne",
    year: "2026",
    context:
      "Partager une photo ou un document lors d'un événement ou en boutique, sans demander d'e-mail ni passer par un service tiers.",
    solution:
      "On dépose un fichier, on obtient un QR code prêt à imprimer en A4. Les fichiers sont stockés sur mon propre serveur.",
    result:
      "Un service public et en ligne sur son propre nom de domaine, qrdrop.online, qui accepte des fichiers jusqu'à 100 Mo.",
    stack: ["React", "TypeScript", "Node.js", "Docker"],
    image: { src: "/projects/qrdrop.webp", alt: "QR Drop : QR code généré pour un fichier, avec boutons de téléchargement et d'impression" },
    url: "https://qrdrop.online",
    featured: true,
    draft: false,
  },
  {
    slug: "portfolio",
    title: "Mon portfolio, rapide et bilingue",
    client: "Projet personnel",
    sector: "Site personnel",
    year: "2026",
    context:
      "Présenter mon double profil, réseau et développement web, avec un site soigné qui reste rapide et lisible sur téléphone.",
    solution:
      "Un site en français et en anglais (la langue du visiteur est détectée), avec des animations discrètes, un formulaire de contact anti-spam et des pages de projets détaillées.",
    result:
      "En ligne sur adambellanger.pro, hébergé sur mon propre serveur et vérifié automatiquement à chaque mise à jour.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Docker"],
    image: { src: "/projects/portfolio.webp", alt: "Page d'accueil du portfolio d'Adam Bellanger" },
    url: "https://adambellanger.pro",
    featured: true,
    draft: false,
  },
  {
    slug: "ce-site",
    title: "Ce site et son configurateur de devis",
    client: "Projet personnel",
    sector: "Indépendant",
    year: "2026",
    context:
      "Je voulais qu'un artisan ou un commerçant puisse savoir combien coûte son projet sans prendre rendez-vous ni lire de jargon.",
    solution:
      "Un site rapide et accessible, avec un configurateur qui donne une fourchette de prix en direct, étape par étape.",
    result:
      "Une estimation en moins de 2 minutes, depuis un téléphone comme depuis un ordinateur.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    image: null,
    featured: false,
    draft: false,
  },
  {
    slug: "serveur",
    title: "Mon serveur d'hébergement",
    client: "Projet personnel",
    sector: "Hébergement",
    year: "2026",
    context:
      "Héberger moi-même les sites et outils que je crée, plutôt que de tout confier à des plateformes dont je ne maîtrise ni le prix ni la sécurité.",
    solution:
      "Un serveur en Europe administré de A à Z : chaque site isolé, HTTPS partout, accès sécurisés, sauvegardes et surveillance de la disponibilité.",
    result:
      "Tous mes projets en ligne tournent dessus. C'est aussi là que j'héberge les sites de mes clients en formule maintenance.",
    stack: ["Linux", "Docker", "Grafana", "Uptime Kuma"],
    image: null,
    featured: false,
    draft: false,
  },
];

export const projects = allProjects.filter((p) => showDrafts || !p.draft);
export const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
