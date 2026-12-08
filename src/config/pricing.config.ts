/**
 * ─────────────────────────────────────────────────────────────
 *  CONFIGURATION DES PRIX — fichier unique
 *  Tout le site lit ce fichier : configurateur de devis, page Services,
 *  page Tarifs, PDF du devis. Modifiez les montants ici, rien d'autre.
 *
 *  ⚠️ Valeurs d'EXEMPLE réalistes (freelance junior, Normandie, 2026).
 *     {{À COMPLÉTER}} : Adam ajustera ces montants avec ses vrais tarifs.
 *
 *  Montants en euros, hors taxes = TTC (TVA non applicable, art. 293 B du CGI).
 * ─────────────────────────────────────────────────────────────
 */

export type ProjectTypeId =
  | "vitrine"
  | "application"
  | "ecommerce"
  | "refonte"
  | "maintenance"
  | "telecom";

export type Billing = "one-off" | "monthly";

export type ProjectType = {
  id: ProjectTypeId;
  label: string;
  /** Phrase courte, sans jargon, affichée sous le titre */
  description: string;
  /** Prix de base (« à partir de ») */
  base: number;
  billing: Billing;
  /** Délai indicatif affiché au client */
  leadTime: string;
};

export type FeatureOption = {
  id: string;
  label: string;
  /** Explication en langage simple (infobulle) */
  help: string;
  price: number;
  /** Types de projet pour lesquels l'option est proposée */
  appliesTo: ProjectTypeId[];
  /** Options déjà incluses d'office pour certains types (affichées cochées, non facturées) */
  includedIn?: ProjectTypeId[];
};

export type ChoiceOption = {
  id: string;
  label: string;
  help?: string;
  price: number;
};

export type DeadlineOption = {
  id: string;
  label: string;
  help: string;
  /** Multiplicateur appliqué au total (1 = pas de majoration) */
  multiplier: number;
};

export type PricingConfig = {
  currency: "EUR";
  depositRate: number;
  quoteValidityDays: number;
  range: { low: number; high: number; roundTo: number };
  projectTypes: ProjectType[];
  features: FeatureOption[];
  /** Types de projet pour lesquels l'étape « Contenu & design » est posée */
  contentStepFor: ProjectTypeId[];
  content: { logo: ChoiceOption[]; texts: ChoiceOption[]; photos: ChoiceOption[] };
  deadlines: DeadlineOption[];
  budgets: { id: string; label: string }[];
};

export const pricingConfig: PricingConfig = {
  currency: "EUR",

  /** Acompte demandé à la signature */
  depositRate: 0.3,
  /** Validité du devis PDF */
  quoteValidityDays: 30,
  /** Fourchette affichée autour du total calculé (jamais un prix « faussement précis ») */
  range: { low: 0.9, high: 1.2, roundTo: 50 },

  projectTypes: [
    {
      id: "vitrine",
      label: "Site vitrine",
      description: "Présenter votre activité et être trouvé sur Google.",
      base: 890,
      billing: "one-off",
      leadTime: "2 à 3 semaines",
    },
    {
      id: "application",
      label: "Application web sur mesure",
      description: "Un outil en ligne pour gérer votre activité : réservations, suivi, espace client…",
      base: 3500,
      billing: "one-off",
      leadTime: "6 à 10 semaines",
    },
    {
      id: "ecommerce",
      label: "Boutique en ligne",
      description: "Vendre vos produits sur internet, paiement sécurisé inclus.",
      base: 2400,
      billing: "one-off",
      leadTime: "4 à 6 semaines",
    },
    {
      id: "refonte",
      label: "Refonte de site",
      description: "Moderniser un site existant devenu lent, daté ou difficile à modifier.",
      base: 1200,
      billing: "one-off",
      leadTime: "3 à 4 semaines",
    },
    {
      id: "maintenance",
      label: "Maintenance & hébergement",
      description: "Je m'occupe de tout : hébergement, mises à jour, sauvegardes, petites modifications.",
      base: 39,
      billing: "monthly",
      leadTime: "Mise en place sous 1 semaine",
    },
    {
      id: "telecom",
      label: "Téléphonie & réseau",
      description: "Standard téléphonique, Wi-Fi et réseau de bureau qui fonctionnent, tout simplement.",
      base: 350,
      billing: "one-off",
      leadTime: "1 à 2 semaines",
    },
  ],

  features: [
    // — Sites & applications —
    {
      id: "extra-pages",
      label: "Jusqu'à 10 pages",
      help: "La formule de base comprend 5 pages (accueil, services, à propos, contact…). Cochez si vous en voulez davantage.",
      price: 400,
      appliesTo: ["vitrine", "refonte"],
    },
    {
      id: "cms",
      label: "Modifier vos textes vous-même",
      help: "Un espace simple, sans code, pour changer vos textes, photos ou horaires quand vous le souhaitez.",
      price: 400,
      appliesTo: ["vitrine", "refonte"],
      includedIn: ["ecommerce", "application"],
    },
    {
      id: "booking",
      label: "Prise de rendez-vous en ligne",
      help: "Vos clients réservent un créneau directement sur le site, vous recevez une notification.",
      price: 450,
      appliesTo: ["vitrine", "refonte", "application"],
    },
    {
      id: "blog",
      label: "Actualités / blog",
      help: "Publier des articles ou des nouvelles. Excellent pour être mieux trouvé sur Google.",
      price: 350,
      appliesTo: ["vitrine", "refonte", "ecommerce"],
    },
    {
      id: "multilingual",
      label: "Site en 2 langues",
      help: "Une version anglaise (ou autre langue) de votre site, avec un sélecteur de langue.",
      price: 550,
      appliesTo: ["vitrine", "refonte", "ecommerce", "application"],
    },
    {
      id: "local-seo",
      label: "Visibilité locale renforcée",
      help: "Fiche Google Business optimisée et pages dédiées à vos villes d'intervention pour apparaître dans les recherches locales.",
      price: 300,
      appliesTo: ["vitrine", "refonte", "ecommerce"],
    },
    {
      id: "newsletter",
      label: "Inscription à une newsletter",
      help: "Un formulaire pour récolter les e-mails de vos clients et leur envoyer vos nouveautés.",
      price: 250,
      appliesTo: ["vitrine", "refonte", "ecommerce"],
    },
    {
      id: "payments",
      label: "Paiement en ligne",
      help: "Encaisser des acomptes ou des commandes par carte bancaire, de façon sécurisée.",
      price: 600,
      appliesTo: ["vitrine", "refonte", "application"],
      includedIn: ["ecommerce"],
    },
    {
      id: "large-catalog",
      label: "Plus de 50 produits",
      help: "La formule de base comprend la mise en place de 50 produits maximum. Au-delà, j'importe votre catalogue pour vous.",
      price: 600,
      appliesTo: ["ecommerce"],
    },
    {
      id: "accounts",
      label: "Espace client avec connexion",
      help: "Vos clients créent un compte pour retrouver leurs commandes, documents ou rendez-vous.",
      price: 900,
      appliesTo: ["ecommerce", "application"],
    },
    {
      id: "dashboard",
      label: "Tableau de bord de gestion",
      help: "Un écran pour suivre vos chiffres, vos demandes et gérer vos données au même endroit.",
      price: 1200,
      appliesTo: ["application"],
    },
    {
      id: "integrations",
      label: "Connexion à vos outils",
      help: "Relier le site à votre agenda, logiciel de facturation, CRM ou tableur pour éviter la double saisie.",
      price: 700,
      appliesTo: ["application", "ecommerce", "vitrine", "refonte"],
    },
    // — Maintenance (mensuel) —
    {
      id: "priority-support",
      label: "Assistance prioritaire",
      help: "Réponse sous 4 h ouvrées au lieu de 48 h, pour les sites dont dépend votre chiffre d'affaires.",
      price: 30,
      appliesTo: ["maintenance"],
    },
    {
      id: "monthly-edits",
      label: "1 h de modifications par mois",
      help: "Changer un texte, ajouter une photo, une page promo… je m'en occupe chaque mois.",
      price: 45,
      appliesTo: ["maintenance"],
    },
    {
      id: "stats-report",
      label: "Rapport de visites mensuel",
      help: "Un résumé clair chaque mois : combien de visiteurs, d'où ils viennent, ce qui marche.",
      price: 15,
      appliesTo: ["maintenance"],
    },
    // — Téléphonie & réseau —
    {
      id: "voip",
      label: "Standard téléphonique",
      help: "Un numéro pro, une musique d'attente, la redirection vers votre portable : vos appels ne se perdent plus.",
      price: 450,
      appliesTo: ["telecom"],
    },
    {
      id: "wifi",
      label: "Wi-Fi pro (bureaux + invités)",
      help: "Un Wi-Fi qui couvre tous vos locaux, avec un accès séparé et sécurisé pour vos visiteurs.",
      price: 350,
      appliesTo: ["telecom"],
    },
    {
      id: "cabling",
      label: "Câblage et baie réseau",
      help: "Tirage de câbles, prises réseau et armoire de brassage rangée proprement.",
      price: 600,
      appliesTo: ["telecom"],
    },
    {
      id: "remote-access",
      label: "Accès à distance sécurisé",
      help: "Travailler de chez vous sur les fichiers du bureau, en toute sécurité (VPN).",
      price: 300,
      appliesTo: ["telecom"],
    },
  ],

  contentStepFor: ["vitrine", "application", "ecommerce", "refonte"],

  /** Étape « Contenu & design » : chaque question a des réponses, chacune avec un coût éventuel */
  content: {
    logo: [
      { id: "have", label: "J'ai déjà un logo", price: 0 },
      { id: "refresh", label: "J'en ai un, mais il mérite un coup de neuf", price: 200 },
      { id: "need", label: "Je n'ai pas de logo", help: "Création d'un logo simple et de vos couleurs.", price: 350 },
    ],
    texts: [
      { id: "have", label: "J'ai mes textes", price: 0 },
      { id: "partial", label: "J'ai des idées, il faut les mettre en forme", price: 250 },
      { id: "need", label: "J'ai besoin qu'on les écrive pour moi", help: "Rédaction après un entretien de 45 min avec vous.", price: 450 },
    ],
    photos: [
      { id: "have", label: "J'ai mes photos", price: 0 },
      { id: "stock", label: "Utiliser des photos libres de droits", price: 100 },
      { id: "need", label: "J'aimerais un shooting photo", help: "Réalisé par un photographe professionnel local, que j'organise pour vous (budget indicatif).", price: 450 },
    ],
  },

  deadlines: [
    { id: "flexible", label: "Pas pressé", help: "On cale le planning ensemble.", multiplier: 1 },
    { id: "standard", label: "Dans 1 à 2 mois", help: "Le délai le plus courant.", multiplier: 1 },
    { id: "soon", label: "Dans le mois", help: "Planning resserré : +15 %.", multiplier: 1.15 },
    { id: "urgent", label: "Moins de 2 semaines", help: "Je réorganise mon planning pour vous : +35 %.", multiplier: 1.35 },
  ],

  /** Budget indicatif : sert uniquement à mieux vous conseiller, n'influe pas sur le prix */
  budgets: [
    { id: "lt1k", label: "Moins de 1 000 €" },
    { id: "1k-3k", label: "1 000 – 3 000 €" },
    { id: "3k-6k", label: "3 000 – 6 000 €" },
    { id: "gt6k", label: "Plus de 6 000 €" },
    { id: "unknown", label: "Je ne sais pas encore" },
  ],
};

export function getProjectType(id: ProjectTypeId): ProjectType {
  const type = pricingConfig.projectTypes.find((t) => t.id === id);
  if (!type) throw new Error(`Type de projet inconnu : ${id}`);
  return type;
}
