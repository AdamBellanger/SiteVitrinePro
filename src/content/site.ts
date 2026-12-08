/**
 * Identité, coordonnées et informations légales — modifiez ici, tout le site suit
 * (pied de page, mentions légales, CGV, confidentialité, devis PDF, données structurées).
 * Toutes les valeurs « {{À COMPLÉTER}} » sont listées dans TODO.md.
 */
export const TODO = "{{À COMPLÉTER}}";

type Insurance = { insurer: string; contract: string; coverage: string } | null;

export const site = {
  name: "Adam Bellanger",
  shortName: "Adam B.",
  role: "Développeur web freelance",
  tagline: "Sites web et outils sur mesure pour les entreprises de toute la France",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "fr_FR",

  contact: {
    /** Adresse e-mail professionnelle affichée publiquement */
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@votre-domaine.fr",
    /** Laisser null pour ne pas afficher de téléphone */
    phone: null as string | null,
    /** Horaires affichés sur la page Contact */
    hours: "Du lundi au vendredi, 9 h – 18 h",
  },

  location: {
    city: "Rouen",
    region: "Normandie",
    postalCode: "76000",
    country: "FR",
    area: ["Partout en France, à distance", "Sur place à Rouen et en Normandie"],
  },

  promises: {
    responseTime: "48 h",
    responseTimeLong: "sous 48 h ouvrées",
  },

  legal: {
    /** Nom et prénom de l'entrepreneur (= directeur de la publication) */
    owner: "Adam Bellanger",
    status: "Entrepreneur individuel (micro-entreprise)",
    siret: TODO,
    /** Adresse professionnelle ou de domiciliation (obligatoire dans les mentions légales) */
    address: TODO,
    /** Depuis 2023, toutes les entreprises sont inscrites au Registre national des entreprises (RNE) */
    registry: "Immatriculée au Registre national des entreprises (RNE)",
    vatMention: "TVA non applicable, art. 293 B du CGI",
    /** Assurance responsabilité civile professionnelle — remplacer par null si aucune */
    insurance: { insurer: TODO, contract: TODO, coverage: "France" } as Insurance,
    /** Médiateur de la consommation (obligatoire dès qu'un particulier peut être client) */
    mediator: { name: TODO, address: TODO, website: TODO },
    /** Hébergeur du site (serveur Hetzner) */
    host: {
      name: "Hetzner Online GmbH",
      address: "Industriestr. 25, 91710 Gunzenhausen, Allemagne",
      phone: "+49 9831 505-0",
      website: "https://www.hetzner.com",
    },
    /** Date de dernière mise à jour des pages juridiques (ex. « 8 décembre 2026 ») */
    updatedAt: TODO,
  },

  social: {
    /** URL complètes, ou null pour masquer */
    linkedin: null as string | null,
    github: null as string | null,
  },
} as const;
