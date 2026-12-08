/**
 * Identité et coordonnées — modifiez ici, tout le site suit.
 * Les valeurs {{À COMPLÉTER}} sont à renseigner avant la mise en ligne.
 */
export const site = {
  name: "Adam Bellanger",
  shortName: "Adam B.",
  role: "Développeur web & technicien réseau",
  tagline: "Sites web et outils sur mesure pour les entreprises de Rouen et de Normandie",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "fr_FR",

  contact: {
    /** {{À COMPLÉTER}} — adresse e-mail professionnelle affichée publiquement */
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@votre-domaine.fr",
    /** {{À COMPLÉTER}} — laisser null pour ne pas afficher de téléphone */
    phone: null as string | null,
  },

  location: {
    city: "Rouen",
    region: "Normandie",
    postalCode: "76000",
    country: "FR",
    /** Zone d'intervention affichée */
    area: ["Rouen et sa métropole", "Toute la Normandie", "Partout en France, à distance"],
  },

  promises: {
    responseTime: "48 h",
    responseTimeLong: "sous 48 h ouvrées",
  },

  legal: {
    status: "Entrepreneur individuel (micro-entreprise)",
    siret: "{{À COMPLÉTER}}",
    vatMention: "TVA non applicable, art. 293 B du CGI",
  },

  social: {
    /** {{À COMPLÉTER}} — URL complètes, ou null pour masquer */
    linkedin: null as string | null,
    github: null as string | null,
  },
} as const;
