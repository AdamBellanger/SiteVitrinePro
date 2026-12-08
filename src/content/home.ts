import { pricingConfig } from "@/config/pricing.config";
import { site } from "./site";

const deposit = Math.round(pricingConfig.depositRate * 100);

export const hero = {
  availability: {
    short: `Disponible · ${site.location.city} & ${site.location.region}`,
    long: `Disponible pour de nouveaux projets · ${site.location.city} & ${site.location.region}`,
  },
  /** La promesse, en une phrase. Les mots entre [crochets] sont soulignés. */
  title: "Un site professionnel qui donne envie de [vous appeler].",
  lead: `Je suis Adam, développeur web à ${site.location.city}. Je crée des sites et des outils en ligne pour les artisans, commerçants, TPE et associations, avec un prix annoncé dès le départ et un seul interlocuteur du début à la fin.`,
  reassurance: ["Estimation immédiate", `Devis ferme sous ${site.promises.responseTime}`, "Gratuit et sans engagement"],
};

export const benefits = [
  {
    icon: "euro",
    title: "Un prix clair avant de commencer",
    text: `Une fourchette en 2 minutes, puis un devis ferme sous ${site.promises.responseTime}. Ce qui n'est pas écrit dans le devis ne vous sera pas facturé.`,
  },
  {
    icon: "handshake",
    title: "Une vraie personne, près de chez vous",
    text: `Vous échangez directement avec celui qui construit votre site. Pas de commercial, pas de sous-traitance. Rendez-vous possible à ${site.location.city}.`,
  },
  {
    icon: "gauge",
    title: "Un site rapide, visible et à vous",
    text: "Pensé d'abord pour le téléphone, optimisé pour Google, et entièrement à votre nom : domaine, accès et code source.",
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
    text: `Un appel ou un café à ${site.location.city} pour préciser vos besoins. Vous recevez un devis ferme et détaillé.`,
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
