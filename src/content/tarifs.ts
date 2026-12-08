import { pricingConfig as p } from "@/config/pricing.config";
import { formatEuro } from "@/lib/utils";
import type { FaqItem } from "./faq";

const deposit = Math.round(p.depositRate * 100);

export const included = [
  "Un devis détaillé, ligne par ligne",
  "Une maquette à valider avant le développement",
  `${p.includedRevisions} séries de retouches à chaque étape (maquette, puis version finale)`,
  "La mise en ligne et la configuration du nom de domaine",
  "Une prise en main de 30 min pour être autonome",
  `${p.warrantyDays} jours de corrections gratuites après la mise en ligne`,
];

export const notIncluded = [
  { label: "Le nom de domaine", detail: "Environ 10 à 20 € par an, enregistré à votre nom." },
  { label: "L'hébergement", detail: "Sauf si vous choisissez la formule maintenance & hébergement." },
  { label: "Les textes et les photos", detail: "Sauf si vous prenez l'option correspondante." },
  { label: "Les licences payantes", detail: "Polices, photos premium ou extensions, uniquement si vous en voulez." },
  { label: "Les commissions de paiement", detail: "Prélevées par le prestataire de paiement sur chaque vente (boutique en ligne)." },
  { label: "Les nouvelles demandes", detail: `Après validation du devis, sur devis complémentaire ou au tarif de ${formatEuro(p.hourlyRate)} / h.` },
];

export const paymentTerms = [
  {
    title: `Acompte de ${deposit} %`,
    text: "À la signature du devis. Il bloque votre créneau dans mon planning.",
  },
  {
    title: "Solde à la mise en ligne",
    text: "Vous payez le reste une fois le site validé et publié. Pour les projets importants, un paiement en 3 fois est possible (30 / 40 / 30 %).",
  },
  {
    title: "Par virement",
    text: "Facture conforme à chaque étape. TVA non applicable : le prix affiché est le prix payé.",
  },
  {
    title: "Maintenance sans engagement",
    text: "Facturée chaque mois, résiliable à tout moment avec un mois de préavis.",
  },
];

export const tarifsFaq: FaqItem[] = [
  {
    question: "Pourquoi une fourchette et pas un prix exact ?",
    answer:
      "Parce que deux sites « vitrine » peuvent être très différents. La fourchette vous donne un ordre d'idée honnête tout de suite. Après un court échange, je vous envoie un devis au prix ferme : c'est ce prix-là qui s'applique.",
  },
  {
    question: "Le devis est-il vraiment gratuit ?",
    answer: "Oui, gratuit et sans engagement. Vous n'avez rien à payer tant que vous n'avez pas signé le devis.",
  },
  {
    question: "Et si je veux changer quelque chose en cours de route ?",
    answer: `C'est normal et prévu : ${p.includedRevisions} séries de retouches sont incluses à chaque étape. Si vous souhaitez ajouter une fonctionnalité, je vous fais un devis complémentaire avant de commencer, jamais de mauvaise surprise sur la facture.`,
  },
  {
    question: "Pourquoi un supplément pour les délais courts ?",
    answer:
      "Un délai serré m'oblige à réorganiser mon planning et à travailler en priorité sur votre projet. Si vous n'êtes pas pressé, aucun supplément n'est appliqué.",
  },
  {
    question: "Est-ce que je peux payer en plusieurs fois ?",
    answer: `Oui. Par défaut : ${deposit} % à la signature et le solde à la mise en ligne. Pour les projets importants, on peut prévoir 3 échéances.`,
  },
];
