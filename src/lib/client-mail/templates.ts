import { pricingConfig } from "@/config/pricing.config";
import { site } from "@/content/site";
import { firstName, formatDateFr, type QuoteView } from "@/lib/quote/view";
import { formatEuro } from "@/lib/utils";
import type { EmailTemplate } from "./kinds";

/**
 * Modèles pré-remplis : Adam les relit et les modifie avant envoi. Ton : vouvoiement, simple, sans jargon.
 * La formule d'appel est incluse, la signature est ajoutée automatiquement à l'e-mail.
 */

const hello = (name: string) => `Bonjour ${firstName(name)},`;
const bye = "Bonne journée,";

export function quoteTemplates(q: QuoteView, opts: { accepted: boolean; progress: number | null }): EmailTemplate[] {
  const per = q.billing === "monthly" ? " par mois" : "";
  const total = `${formatEuro(q.total)}${per}`;
  const subjectBase = `${q.projectLabel} · devis ${q.number}`;
  const warranty = pricingConfig.warrantyDays;
  const deposit = q.deposit > 0 ? formatEuro(q.deposit) : null;

  const templates: EmailTemplate[] = [
    {
      kind: "reply",
      label: "Message libre",
      hint: "Répondre à une question, proposer un appel…",
      subject: `Re: ${subjectBase}`,
      body: `${hello(q.client.name)}\n\n\n\n${bye}`,
      attachPdf: false,
      acceptButton: false,
      progress: false,
    },
    {
      kind: "quote",
      label: "Envoyer le devis",
      hint: "Devis PDF en pièce jointe + bouton d'acceptation en ligne. Passe le statut à « Envoyé ».",
      subject: `Votre devis ${q.number} : ${q.projectLabel}`,
      body: `${hello(q.client.name)}

Merci pour votre demande. Comme convenu, vous trouverez ci-joint mon devis pour votre projet (${q.projectLabel.toLowerCase()}), d'un montant de ${total}.

Il est valable jusqu'au ${formatDateFr(q.validUntil)}. Vous pouvez l'accepter en ligne en un clic avec le bouton ci-dessous, ou simplement me répondre si vous souhaitez ajuster quelque chose : nous en discutons volontiers.${deposit ? `\n\nÀ l'acceptation, un acompte de ${deposit} permet de bloquer le créneau et de démarrer.` : ""}

${bye}`,
      attachPdf: true,
      acceptButton: true,
      progress: false,
    },
    {
      kind: "reminder",
      label: "Relancer",
      hint: "Quelques jours après l'envoi, sans réponse. Rappelle le lien d'acceptation.",
      subject: `Votre devis ${q.number} : avez-vous pu le consulter ?`,
      body: `${hello(q.client.name)}

Je me permets de revenir vers vous au sujet du devis ${q.number} pour votre projet (${q.projectLabel.toLowerCase()}), que je vous ai transmis récemment.

Avez-vous pu le consulter ? Si vous avez des questions, ou si un point ne vous convient pas (budget, délai, fonctionnalités), dites-le-moi : je peux l'adapter. Il reste valable jusqu'au ${formatDateFr(q.validUntil)}.

${bye}`,
      attachPdf: true,
      acceptButton: true,
      progress: false,
    },
    {
      kind: "start",
      label: "Lancer le projet",
      hint: "Après l'acceptation : remerciements, acompte, prochaines étapes.",
      subject: `Lancement de votre projet : ${q.projectLabel}`,
      body: `${hello(q.client.name)}

Merci pour votre confiance, je suis ravi de travailler avec vous !

Voici les prochaines étapes :
1. ${deposit ? `Je vous envoie la facture d'acompte (${deposit}). Le projet démarre dès sa réception.` : "Nous fixons ensemble la date de démarrage."}
2. Nous faisons un point de lancement (30 minutes, en visio ou par téléphone) pour valider vos attentes, le contenu et le planning.
3. Je vous tiens informé de l'avancement à chaque étape importante, avec un lien pour voir le site en cours de construction.

Pour préparer notre échange, pouvez-vous m'indiquer vos disponibilités dans les prochains jours ?

${bye}`,
      attachPdf: false,
      acceptButton: false,
      progress: false,
    },
    {
      kind: "content",
      label: "Demander les contenus",
      hint: "Logo, textes, photos, accès : ce dont vous avez besoin pour avancer.",
      subject: `Contenus pour votre site : ce dont j'ai besoin`,
      body: `${hello(q.client.name)}

Pour avancer sur votre site, j'aurais besoin des éléments suivants :

- votre logo (idéalement en SVG ou PNG haute définition) ;
- les textes de présentation (même en brouillon, je peux les retravailler) ;
- vos photos (locaux, équipe, réalisations, produits) ;
- vos coordonnées et horaires à afficher ;
- le cas échéant, les accès à votre nom de domaine ou à votre hébergement actuel.

Vous pouvez me les envoyer en répondant à cet e-mail (ou par WeTransfer pour les fichiers lourds).

Merci d'avance,`,
      attachPdf: false,
      acceptButton: false,
      progress: false,
    },
    {
      kind: "progress",
      label: "Point d'avancement",
      hint: "Ce qui est fait, la suite, ce qu'il vous faut. Met à jour l'avancement du projet.",
      subject: `Avancement de votre projet : ${q.projectLabel}`,
      body: `${hello(q.client.name)}

Voici où en est votre projet.

Ce qui est fait :
- 

Prochaine étape :
- 

Ce dont j'ai besoin de votre côté :
- 

N'hésitez pas si vous avez des questions ou des remarques.

${bye}`,
      attachPdf: false,
      acceptButton: false,
      progress: true,
    },
    {
      kind: "delivery",
      label: "Annoncer la mise en ligne",
      hint: "Site en ligne, garantie, solde. Passe l'avancement à 100 %.",
      subject: `Votre site est en ligne !`,
      body: `${hello(q.client.name)}

Bonne nouvelle : votre site est en ligne à l'adresse suivante :
https://

Prenez le temps de le parcourir. Pendant ${warranty} jours, je corrige gratuitement tout ce qui ne fonctionnerait pas comme prévu : signalez-moi simplement ce que vous remarquez.

${deposit ? "Je vous adresse la facture du solde dans un e-mail séparé.\n\n" : ""}Merci encore pour votre confiance. Et si vous êtes satisfait, un petit avis me serait très précieux.

${bye}`,
      attachPdf: false,
      acceptButton: false,
      progress: false,
    },
  ];

  // Selon l'état du devis, on met en avant les modèles pertinents
  if (opts.accepted) return templates.filter((t) => t.kind !== "quote" && t.kind !== "reminder");
  return templates;
}

export function contactTemplates(name: string, subjectLabel: string): EmailTemplate[] {
  return [
    {
      kind: "reply",
      label: "Répondre",
      hint: "Réponse à ce message.",
      subject: `Re: ${subjectLabel}`,
      body: `${hello(name)}\n\nMerci pour votre message.\n\n\n\n${bye}`,
      attachPdf: false,
      acceptButton: false,
      progress: false,
    },
    {
      kind: "reply",
      label: "Proposer un devis",
      hint: "Invite à remplir le configurateur de devis (2 minutes).",
      subject: `Re: ${subjectLabel}`,
      body: `${hello(name)}

Merci pour votre message. Pour vous faire une proposition précise, le plus simple est de passer par mon configurateur de devis : 2 minutes, et vous recevez une estimation détaillée immédiatement.
${site.url}/devis

Je reviens ensuite vers vous ${site.promises.responseTimeLong} pour en discuter.

${bye}`,
      attachPdf: false,
      acceptButton: false,
      progress: false,
    },
  ];
}
