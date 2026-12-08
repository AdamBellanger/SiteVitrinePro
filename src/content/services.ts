import { getProjectType, type ProjectTypeId } from "@/config/pricing.config";

export type ServiceIcon = "monitor" | "app" | "shop" | "refresh" | "shield" | "network";

export type Service = {
  id: ProjectTypeId;
  icon: ServiceIcon;
  title: string;
  /** Une phrase pour l'aperçu en page d'accueil */
  summary: string;
  /** Pour qui ? */
  forWho: string[];
  /** Ce que le client obtient concrètement */
  youGet: string[];
  /** Calculés depuis pricing.config.ts — ne pas modifier ici */
  fromPrice: number;
  billing: "one-off" | "monthly";
  leadTime: string;
};

type ServiceContent = Omit<Service, "fromPrice" | "billing" | "leadTime">;

const content: ServiceContent[] = [
  {
    id: "vitrine",
    icon: "monitor",
    title: "Site vitrine",
    summary: "Votre activité présentée clairement, trouvable sur Google, parfaite sur téléphone.",
    forWho: [
      "Artisans, commerçants, indépendants et professions libérales",
      "Associations qui veulent présenter leurs actions",
      "Toute entreprise sans site, ou avec une simple page Facebook",
    ],
    youGet: [
      "Jusqu'à 5 pages sur mesure, à vos couleurs",
      "Un formulaire de contact qui arrive directement dans votre boîte mail",
      "Les bases du référencement Google (titres, fiche locale, vitesse)",
      "Nom de domaine et hébergement configurés, vous en restez propriétaire",
      "Une prise en main de 30 min pour être autonome",
    ],
  },
  {
    id: "application",
    icon: "app",
    title: "Application web sur mesure",
    summary: "Un outil en ligne taillé pour votre façon de travailler, pas l'inverse.",
    forWho: [
      "PME qui jonglent entre tableurs, e-mails et papier",
      "Entreprises qui veulent un espace client ou un outil de réservation",
      "Projets qu'aucun logiciel du commerce ne couvre vraiment",
    ],
    youGet: [
      "Un atelier de cadrage pour comprendre votre besoin réel",
      "Une maquette cliquable validée avant toute ligne de code",
      "Une application sécurisée, accessible depuis un navigateur",
      "Des livraisons par étapes : vous testez au fur et à mesure",
      "La documentation et le code source vous appartiennent",
    ],
  },
  {
    id: "ecommerce",
    icon: "shop",
    title: "Boutique en ligne",
    summary: "Vendez vos produits en ligne, avec paiement sécurisé et gestion simple des commandes.",
    forWho: [
      "Commerçants et producteurs locaux qui veulent vendre en ligne",
      "Créateurs et artisans d'art",
      "Boutiques qui proposent le retrait en magasin (click & collect)",
    ],
    youGet: [
      "Votre catalogue mis en place (jusqu'à 50 produits)",
      "Paiement par carte sécurisé et suivi des commandes",
      "Gestion des stocks, livraisons et retrait en boutique",
      "Un espace d'administration simple pour tout gérer seul",
      "Pages légales (CGV, retours) prêtes à compléter",
    ],
  },
  {
    id: "refonte",
    icon: "refresh",
    title: "Refonte de site",
    summary: "Votre site actuel est lent, daté ou impossible à modifier ? On le remet à neuf.",
    forWho: [
      "Sites de plus de 5 ans qui ne s'affichent pas bien sur téléphone",
      "Sites lents ou mal placés sur Google",
      "Sites dont vous ne pouvez plus modifier le contenu",
    ],
    youGet: [
      "Un bilan gratuit de votre site actuel : ce qui marche, ce qui bloque",
      "Une nouvelle version moderne qui reprend vos contenus utiles",
      "Les anciennes adresses redirigées pour ne pas perdre votre référencement",
      "Un site nettement plus rapide",
    ],
  },
  {
    id: "maintenance",
    icon: "shield",
    title: "Maintenance & hébergement",
    summary: "Je m'occupe de la technique pour que votre site reste rapide, sûr et à jour.",
    forWho: [
      "Clients qui ne veulent pas s'occuper de la technique",
      "Sites existants sans suivi (même s'ils n'ont pas été faits par moi)",
    ],
    youGet: [
      "Hébergement rapide en Europe, certificat de sécurité (HTTPS) inclus",
      "Mises à jour de sécurité et sauvegardes quotidiennes",
      "Surveillance : je suis alerté si votre site tombe",
      "Un interlocuteur joignable, réponse sous 48 h",
      "Sans engagement de durée, résiliable chaque mois",
    ],
  },
  {
    id: "telecom",
    icon: "network",
    title: "Téléphonie & réseau pour entreprises",
    summary: "Standard téléphonique, Wi-Fi et réseau de bureau installés proprement et expliqués simplement.",
    forWho: [
      "TPE et commerces qui s'installent ou déménagent",
      "Bureaux où le Wi-Fi coupe et où les appels se perdent",
      "Cabinets et agences qui veulent travailler à distance en sécurité",
    ],
    youGet: [
      "Un diagnostic de votre installation actuelle (sur place en Normandie, à distance ailleurs)",
      "Un standard téléphonique moderne (téléphonie IP)",
      "Un Wi-Fi qui couvre vos locaux, avec accès invités séparé",
      "Un plan de votre réseau et une fiche « que faire si ça ne marche plus »",
    ],
  },
];

/** Services enrichis avec les prix et délais de pricing.config.ts */
export const services: Service[] = content.map((s) => {
  const type = getProjectType(s.id);
  return { ...s, fromPrice: type.base, billing: type.billing, leadTime: type.leadTime };
});
