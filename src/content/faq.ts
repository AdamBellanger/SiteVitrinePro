import { formatEuro } from "@/lib/utils";
import { getProjectType, pricingConfig } from "@/config/pricing.config";

export type FaqItem = { question: string; answer: string };

const vitrine = getProjectType("vitrine");
const deposit = Math.round(pricingConfig.depositRate * 100);

/** FAQ courte de la page d'accueil */
export const homeFaq: FaqItem[] = [
  {
    question: "Combien coûte un site internet ?",
    answer: `Un site vitrine démarre à ${formatEuro(vitrine.base)}. Le prix dépend surtout du nombre de pages et des fonctionnalités. Le configurateur vous donne une fourchette en 2 minutes, puis je vous envoie un devis ferme sous 48 h. Gratuit et sans engagement.`,
  },
  {
    question: "Combien de temps faut-il pour créer mon site ?",
    answer: `Comptez ${vitrine.leadTime} pour un site vitrine, une fois vos textes et photos réunis. Le délai exact est écrit dans le devis, et je vous tiens au courant à chaque étape.`,
  },
  {
    question: "Est-ce que le site m'appartient ?",
    answer:
      "Oui, entièrement. Le nom de domaine est enregistré à votre nom, et vous recevez les accès et le code source. Vous restez libre de changer de prestataire quand vous le voulez.",
  },
  {
    question: "Pourrai-je modifier mon site moi-même ?",
    answer:
      "Oui, si vous le souhaitez : je peux ajouter un espace simple pour changer vos textes et photos, sans connaissances techniques. Je vous montre comment faire lors d'une prise en main.",
  },
  {
    question: "Comment se passe le paiement ?",
    answer: `Un acompte de ${deposit} % à la signature du devis, le solde à la mise en ligne. Pas de frais cachés : ce qui n'est pas dans le devis n'est pas facturé sans votre accord écrit.`,
  },
  {
    question: "Vous travaillez avec des clients loin de Rouen ?",
    answer:
      "Oui, partout en France. Tout se fait très bien à distance : visio, e-mail et un lien pour suivre l'avancement de votre site. Si vous êtes en Normandie, je peux aussi passer vous voir.",
  },
];
