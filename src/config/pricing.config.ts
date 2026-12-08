/**
 * ─────────────────────────────────────────────────────────────
 *  CONFIGURATION DES PRIX — fichier unique
 *  Tout le site lit ce fichier : configurateur de devis, page Services,
 *  page Tarifs, PDF du devis. Modifiez les montants ici, rien d'autre.
 *
 *  Positionnement : freelance junior, nettement sous le marché (recherche de décembre 2026 :
 *  site vitrine en freelance 800–3 000 €, médiane France ~1 200 € ; TJM junior en région
 *  270–360 €/jour ; maintenance PME 40–120 €/mois). Ajustez librement.
 *
 *  Montants en euros, hors taxes = TTC (TVA non applicable, art. 293 B du CGI).
 * ─────────────────────────────────────────────────────────────
 */

export type ProjectTypeId =
  | "vitrine"
  | "application"
  | "ecommerce"
  | "refonte"
  | "maintenance";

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
  hourlyRate: number;
  includedRevisions: number;
  warrantyDays: number;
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
  /** Tarif horaire des travaux hors devis (retouches supplémentaires, évolutions) — {{À COMPLÉTER}} */
  hourlyRate: 30,
  /** Séries de retouches incluses à chaque étape (maquette, version finale) */
  includedRevisions: 2,
  /** Correction gratuite des anomalies après la mise en ligne, en jours — {{À COMPLÉTER}} à confirmer */
  warrantyDays: 30,
  /** Validité du devis PDF */
  quoteValidityDays: 30,
  /** Fourchette affichée autour du total calculé (jamais un prix « faussement précis ») */
  range: { low: 0.9, high: 1.15, roundTo: 50 },

  projectTypes: [
    {
      id: "vitrine",
      label: "Site vitrine",
      description: "Présenter votre activité et être trouvé sur Google.",
      base: 490,
      billing: "one-off",
      leadTime: "2 à 3 semaines",
    },
    {
      id: "application",
      label: "Application web sur mesure",
      description: "Un outil en ligne pour gérer votre activité : réservations, suivi, espace client…",
      base: 1490,
      billing: "one-off",
      leadTime: "6 à 10 semaines",
    },
    {
      id: "ecommerce",
      label: "Boutique en ligne",
      description: "Vendre vos produits sur internet, paiement sécurisé inclus.",
      base: 1190,
      billing: "one-off",
      leadTime: "4 à 6 semaines",
    },
    {
      id: "refonte",
      label: "Refonte de site",
      description: "Moderniser un site existant devenu lent, daté ou difficile à modifier.",
      base: 590,
      billing: "one-off",
      leadTime: "3 à 4 semaines",
    },
    {
      id: "maintenance",
      label: "Maintenance & hébergement",
      description: "Je m'occupe de tout : hébergement, mises à jour, sauvegardes, petites modifications.",
      base: 25,
      billing: "monthly",
      leadTime: "Mise en place sous 1 semaine",
    },
  ],

  features: [
    // — Sites & applications —
    {
      id: "extra-pages",
      label: "Jusqu'à 10 pages",
      help: "La formule de base comprend 5 pages (accueil, services, à propos, contact…). Cochez si vous en voulez davantage.",
      price: 200,
      appliesTo: ["vitrine", "refonte"],
    },
    {
      id: "cms",
      label: "Modifier vos textes vous-même",
      help: "Un espace simple, sans code, pour changer vos textes, photos ou horaires quand vous le souhaitez.",
      price: 200,
      appliesTo: ["vitrine", "refonte"],
      includedIn: ["ecommerce", "application"],
    },
    {
      id: "booking",
      label: "Prise de rendez-vous en ligne",
      help: "Vos clients réservent un créneau directement sur le site, vous recevez une notification.",
      price: 250,
      appliesTo: ["vitrine", "refonte", "application"],
    },
    {
      id: "blog",
      label: "Actualités / blog",
      help: "Publier des articles ou des nouvelles. Excellent pour être mieux trouvé sur Google.",
      price: 150,
      appliesTo: ["vitrine", "refonte", "ecommerce"],
    },
    {
      id: "multilingual",
      label: "Site en 2 langues",
      help: "Une version anglaise (ou autre langue) de votre site, avec un sélecteur de langue.",
      price: 300,
      appliesTo: ["vitrine", "refonte", "ecommerce", "application"],
    },
    {
      id: "local-seo",
      label: "Visibilité locale renforcée",
      help: "Fiche Google Business optimisée et pages dédiées à vos villes d'intervention pour apparaître dans les recherches locales.",
      price: 150,
      appliesTo: ["vitrine", "refonte", "ecommerce"],
    },
    {
      id: "newsletter",
      label: "Inscription à une newsletter",
      help: "Un formulaire pour récolter les e-mails de vos clients et leur envoyer vos nouveautés.",
      price: 100,
      appliesTo: ["vitrine", "refonte", "ecommerce"],
    },
    {
      id: "payments",
      label: "Paiement en ligne",
      help: "Encaisser des acomptes ou des commandes par carte bancaire, de façon sécurisée.",
      price: 300,
      appliesTo: ["vitrine", "refonte", "application"],
      includedIn: ["ecommerce"],
    },
    {
      id: "large-catalog",
      label: "Plus de 50 produits",
      help: "La formule de base comprend la mise en place de 50 produits maximum. Au-delà, j'importe votre catalogue pour vous.",
      price: 250,
      appliesTo: ["ecommerce"],
    },
    {
      id: "accounts",
      label: "Espace client avec connexion",
      help: "Vos clients créent un compte pour retrouver leurs commandes, documents ou rendez-vous.",
      price: 450,
      appliesTo: ["ecommerce", "application"],
    },
    {
      id: "dashboard",
      label: "Tableau de bord de gestion",
      help: "Un écran pour suivre vos chiffres, vos demandes et gérer vos données au même endroit.",
      price: 600,
      appliesTo: ["application"],
    },
    {
      id: "integrations",
      label: "Connexion à vos outils",
      help: "Relier le site à votre agenda, logiciel de facturation, CRM ou tableur pour éviter la double saisie.",
      price: 350,
      appliesTo: ["application", "ecommerce", "vitrine", "refonte"],
    },
    // — Maintenance (mensuel) —
    {
      id: "priority-support",
      label: "Assistance prioritaire",
      help: "Réponse sous 4 h ouvrées au lieu de 48 h, pour les sites dont dépend votre chiffre d'affaires.",
      price: 15,
      appliesTo: ["maintenance"],
    },
    {
      id: "monthly-edits",
      label: "1 h de modifications par mois",
      help: "Changer un texte, ajouter une photo, une page promo… je m'en occupe chaque mois.",
      price: 30,
      appliesTo: ["maintenance"],
    },
    {
      id: "stats-report",
      label: "Rapport de visites mensuel",
      help: "Un résumé clair chaque mois : combien de visiteurs, d'où ils viennent, ce qui marche.",
      price: 10,
      appliesTo: ["maintenance"],
    },

  ],

  contentStepFor: ["vitrine", "application", "ecommerce", "refonte"],

  /** Étape « Contenu & design » : chaque question a des réponses, chacune avec un coût éventuel */
  content: {
    logo: [
      { id: "have", label: "J'ai déjà un logo", price: 0 },
      { id: "refresh", label: "J'en ai un, mais il mérite un coup de neuf", price: 100 },
      { id: "need", label: "Je n'ai pas de logo", help: "Création d'un logo simple et de vos couleurs.", price: 150 },
    ],
    texts: [
      { id: "have", label: "J'ai mes textes", price: 0 },
      { id: "partial", label: "J'ai des idées, il faut les mettre en forme", price: 100 },
      { id: "need", label: "J'ai besoin qu'on les écrive pour moi", help: "Rédaction après un entretien de 45 min avec vous.", price: 200 },
    ],
    photos: [
      { id: "have", label: "J'ai mes photos", price: 0 },
      { id: "stock", label: "Utiliser des photos libres de droits", price: 50 },
      { id: "need", label: "J'aimerais un shooting photo", help: "Réalisé par un photographe professionnel local, que j'organise pour vous (budget indicatif).", price: 350 },
    ],
  },

  deadlines: [
    { id: "flexible", label: "Pas pressé", help: "On cale le planning ensemble.", multiplier: 1 },
    { id: "standard", label: "Dans 1 à 2 mois", help: "Le délai le plus courant.", multiplier: 1 },
    { id: "soon", label: "Dans le mois", help: "Planning resserré : +10 %.", multiplier: 1.1 },
    { id: "urgent", label: "Moins de 2 semaines", help: "Je réorganise mon planning pour vous : +25 %.", multiplier: 1.25 },
  ],

  /** Budget indicatif : sert uniquement à mieux vous conseiller, n'influe pas sur le prix */
  budgets: [
    { id: "lt500", label: "Moins de 500 €" },
    { id: "500-1k", label: "500 – 1 000 €" },
    { id: "1k-2.5k", label: "1 000 – 2 500 €" },
    { id: "gt2.5k", label: "Plus de 2 500 €" },
    { id: "unknown", label: "Je ne sais pas encore" },
  ],
};

export function getProjectType(id: ProjectTypeId): ProjectType {
  const type = pricingConfig.projectTypes.find((t) => t.id === id);
  if (!type) throw new Error(`Type de projet inconnu : ${id}`);
  return type;
}
