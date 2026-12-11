import { pricingConfig } from "@/config/pricing.config";
import { site } from "./site";

const deposit = Math.round(pricingConfig.depositRate * 100);

export const hero = {
  eyebrow: `Développeur web freelance · Basé à ${site.location.city}, clients dans toute la France`,
  /** La promesse, en une phrase. Les mots entre [crochets] sont soulignés. */
  title: "Un site professionnel qui donne envie de [vous appeler].",
  lead: `Je suis Adam, développeur web basé à ${site.location.city}. Je crée des sites et des outils en ligne pour les artisans, commerçants, TPE et associations de toute la France, avec un prix annoncé dès le départ et un seul interlocuteur du début à la fin.`,
  /** Trois engagements affichés sous le bouton (valeur courte + explication) */
  commitments: [
    { value: "2 min", label: "pour une estimation" },
    { value: site.promises.responseTime, label: "pour un devis ferme" },
    { value: "0 €", label: "devis sans engagement" },
  ],
};

export const benefits = [
  {
    icon: "euro",
    title: "Un prix clair avant de commencer",
    text: `Une fourchette en 2 minutes, puis un devis ferme sous ${site.promises.responseTime}. Ce qui n'est pas écrit dans le devis ne vous sera pas facturé.`,
  },
  {
    icon: "handshake",
    title: "Une vraie personne, où que vous soyez",
    text: `Vous échangez directement avec celui qui construit votre site. Pas de commercial, pas de sous-traitance. En visio partout en France, ou autour d'un café si vous êtes près de ${site.location.city}.`,
  },
  {
    icon: "gauge",
    title: "Un site rapide, sécurisé et à vous",
    text: "Pensé d'abord pour le téléphone, optimisé pour Google, sécurisé (HTTPS) et hébergé en Europe. Entièrement à votre nom : domaine, accès et code source. En option, vous modifiez vos textes vous-même.",
  },
] as const;

export const processSteps = [
  {
    title: "Vous décrivez votre projet",
    text: "En 2 minutes avec le configurateur, sans jargon. Vous voyez tout de suite une fourchette de prix.",
    duration: "2 min",
  },
  {
    title: "On en parle ensemble",
    text: "Un appel ou une visio pour préciser vos besoins. Vous recevez un devis ferme et détaillé.",
    duration: `Sous ${site.promises.responseTime}`,
  },
  {
    title: "Je construis, vous validez",
    text: `Acompte de ${deposit} % au démarrage. Je vous montre l'avancement à chaque étape, deux séries de retouches sont incluses.`,
    duration: "Selon le projet",
  },
  {
    title: "Mise en ligne et suivi",
    text: "Votre site est publié, je vous montre comment vous en servir. Je reste disponible ensuite, avec ou sans contrat de maintenance.",
    duration: "Le jour J",
  },
] as const;
