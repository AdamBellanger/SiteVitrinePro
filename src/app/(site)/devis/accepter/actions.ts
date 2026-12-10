"use server";

import { createElement } from "react";
import { after } from "next/server";
import { z } from "@/lib/validation/zod";
import { site } from "@/content/site";
import { ClientMessageEmail } from "@/emails/client-message";
import { newMessageId, recordAutomaticEmail } from "@/lib/client-mail/send";
import { db } from "@/lib/db";
import { notifyAddress, senderAddress, sendMail } from "@/lib/mail";
import { parseAcceptToken } from "@/lib/quote/acceptance";
import { quotePdfFilename, renderQuotePdf } from "@/lib/quote/pdf";
import { firstName, formatDateFr, toQuoteView } from "@/lib/quote/view";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { formatEuro } from "@/lib/utils";

export type AcceptState = { ok: true } | { ok: false; error: string } | undefined;

const schema = z.object({
  token: z.string().min(10).max(200),
  name: z.string().trim().min(3, "Indiquez votre nom et prénom.").max(120),
  cgv: z.literal("on", { message: "Cochez la case pour confirmer avoir lu les conditions générales de vente." }),
});

/**
 * Acceptation en ligne d'un devis (« double clic » : récapitulatif, puis confirmation explicite,
 * art. 1127-1 du Code civil). Preuve conservée : date, nom saisi, adresse IP.
 */
export async function acceptQuote(_: AcceptState, formData: FormData): Promise<AcceptState> {
  const ip = await getClientIp();
  if (!rateLimit(`accept:${ip}`, { limit: 10, windowMs: 15 * 60_000 }).ok) {
    return { ok: false, error: "Trop de tentatives. Réessayez dans quelques minutes." };
  }
  const parsed = schema.safeParse({ token: formData.get("token"), name: formData.get("name"), cgv: formData.get("cgv") });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Formulaire invalide." };

  const id = parseAcceptToken(parsed.data.token);
  const quote = id ? await db.quote.findUnique({ where: { id } }) : null;
  if (!quote) return { ok: false, error: "Ce lien n'est pas valide." };
  if (quote.status === "accepte") return { ok: true };
  if (quote.status === "refuse") return { ok: false, error: "Ce devis n'est plus d'actualité. Contactez-moi pour en établir un nouveau." };
  if (quote.validUntil.getTime() < Date.now()) return { ok: false, error: "Ce devis a expiré. Contactez-moi pour le mettre à jour." };

  // Mise à jour conditionnelle : deux clics simultanés n'enregistrent qu'une acceptation
  const { count } = await db.quote.updateMany({
    where: { id: quote.id, status: { notIn: ["accepte", "refuse"] } },
    data: { status: "accepte", acceptedAt: new Date(), acceptedName: parsed.data.name, acceptedIp: ip },
  });
  if (count === 1) after(() => confirmAcceptance(quote.id));
  return { ok: true };
}

async function confirmAcceptance(quoteId: string) {
  const quote = await db.quote.findUnique({ where: { id: quoteId } });
  if (!quote) return;
  const view = toQuoteView(quote);
  const pdf = await renderQuotePdf(view).catch(() => null);
  const attachments = pdf ? [{ filename: quotePdfFilename(view), content: pdf, contentType: "application/pdf" }] : [];
  const per = view.billing === "monthly" ? " par mois" : "";

  const subject = `Devis ${view.number} accepté : merci !`;
  const body = `Bonjour ${firstName(view.client.name)},

Merci ! Votre acceptation du devis ${view.number} (${view.projectLabel.toLowerCase()}, ${formatEuro(view.total)}${per}) a bien été enregistrée le ${formatDateFr(view.accepted!.at)}.

Vous trouverez ci-joint le devis portant la mention « Bon pour accord ». Je reviens vers vous très vite pour organiser le démarrage${view.deposit > 0 ? ` et vous adresser la facture d'acompte (${formatEuro(view.deposit)})` : ""}.

Bonne journée,`;
  const messageId = newMessageId();
  let status: "sent" | "outbox" | "failed" = "failed";
  try {
    const r = await sendMail({
      to: view.client.email,
      replyTo: senderAddress,
      subject,
      react: createElement(ClientMessageEmail, { body, attachmentNote: attachments.length ? `devis ${view.number} accepté (PDF)` : null }),
      attachments,
      messageId,
    });
    status = r.delivered ? "sent" : "outbox";
  } catch (error) {
    console.error("[devis] confirmation d'acceptation en échec", error);
  }
  await recordAutomaticEmail({
    quoteId,
    kind: "accepted",
    to: view.client.email,
    subject,
    body,
    messageId,
    status,
    attachments: attachments.map((a) => ({ filename: a.filename, size: a.content.length, contentType: a.contentType })),
  });

  await sendMail({
    to: notifyAddress,
    replyTo: view.client.email,
    subject: `[Devis ${view.number}] Accepté en ligne par ${view.accepted?.name ?? view.client.name}`,
    react: createElement(ClientMessageEmail, {
      body: `Bonne nouvelle : ${view.client.name}${view.client.company ? ` (${view.client.company})` : ""} vient d'accepter le devis ${view.number} en ligne.\n\nMontant : ${formatEuro(view.total)}${per}\nAcompte : ${formatEuro(view.deposit)}\n\nProchaine étape : envoyez l'e-mail « Lancer le projet » depuis l'espace admin.`,
      cta: { label: "Ouvrir le devis dans l'admin", url: `${site.url}/admin/devis/${quoteId}` },
    }),
    attachments,
  }).catch((error) => console.error("[devis] notification d'acceptation en échec", error));
}
