import "server-only";
import { createElement } from "react";
import { randomToken } from "@/lib/admin/crypto";
import { db } from "@/lib/db";
import { ClientMessageEmail } from "@/emails/client-message";
import { messageIdDomain, senderAddress, sendMail } from "@/lib/mail";
import { acceptAvailable, acceptUrl } from "@/lib/quote/acceptance";
import { quotePdfFilename, renderQuotePdf } from "@/lib/quote/pdf";
import { toQuoteView } from "@/lib/quote/view";
import type { EmailKind } from "./kinds";

/**
 * Envoi d'un e-mail à un client depuis l'admin, rattaché à un devis ou à un message de contact.
 * L'e-mail est enregistré dans l'historique quoi qu'il arrive (envoyé, mis en file locale, ou en échec).
 */

export type Target = { type: "quote"; id: string } | { type: "contact"; id: string };

export type SendInput = {
  target: Target;
  kind: EmailKind;
  subject: string;
  body: string;
  attachPdf?: boolean;
  acceptButton?: boolean;
  progress?: number | null;
};

export function newMessageId() {
  return `<${randomToken(18)}@${messageIdDomain()}>`;
}

/** En-têtes de fil : on répond au dernier e-mail de l'échange */
async function threadHeaders(target: Target) {
  const previous = await db.emailMessage.findMany({
    where: target.type === "quote" ? { quoteId: target.id } : { contactId: target.id },
    orderBy: { createdAt: "asc" },
    select: { messageId: true },
  });
  const ids = previous.map((m) => m.messageId).filter((id): id is string => Boolean(id));
  return { inReplyTo: ids.at(-1), references: ids.slice(-10) };
}

export async function sendClientEmail(input: SendInput) {
  const quote = input.target.type === "quote" ? await db.quote.findUnique({ where: { id: input.target.id } }) : null;
  const contact = input.target.type === "contact" ? await db.contactMessage.findUnique({ where: { id: input.target.id } }) : null;
  const recipient = quote?.email ?? contact?.email;
  if (!recipient) throw new Error("Destinataire introuvable");

  const view = quote ? toQuoteView(quote) : null;
  const attachments = [];
  if (input.attachPdf && view) {
    attachments.push({ filename: quotePdfFilename(view), content: await renderQuotePdf(view), contentType: "application/pdf" });
  }

  const canAccept = Boolean(quote && input.acceptButton && acceptAvailable() && quote.status !== "accepte" && quote.status !== "refuse");
  const cta = canAccept && quote ? { label: "Consulter et accepter le devis", url: acceptUrl(quote.id), note: "Acceptation en ligne sécurisée, sans impression ni signature manuscrite." } : null;
  const progress = input.kind === "progress" ? (input.progress ?? null) : input.kind === "delivery" ? 100 : null;

  const messageId = newMessageId();
  const thread = await threadHeaders(input.target);

  let status: "sent" | "outbox" | "failed" = "failed";
  let error: string | null = null;
  try {
    const result = await sendMail({
      to: recipient,
      replyTo: senderAddress,
      subject: input.subject,
      react: createElement(ClientMessageEmail, {
        body: input.body,
        cta,
        progress,
        attachmentNote: attachments.length ? `devis ${view?.number} (PDF)` : null,
      }),
      attachments,
      messageId,
      inReplyTo: thread.inReplyTo,
      references: thread.references,
    });
    status = result.delivered ? "sent" : "outbox";
  } catch (e) {
    error = e instanceof Error ? e.message.slice(0, 500) : "Erreur inconnue";
    console.error("[mail] envoi au client en échec", e);
  }

  const email = await db.emailMessage.create({
    data: {
      direction: "out",
      kind: input.kind,
      quoteId: quote?.id ?? null,
      contactId: contact?.id ?? null,
      fromEmail: senderAddress,
      toEmail: recipient,
      subject: input.subject,
      body: input.body + (cta ? `\n\n[Bouton : ${cta.label}]` : ""),
      attachments: attachments.length ? attachments.map((a) => ({ filename: a.filename, size: a.content.length, contentType: a.contentType })) : undefined,
      status,
      error,
      messageId,
      inReplyTo: thread.inReplyTo ?? null,
    },
  });

  // Effets sur le suivi du projet (seulement si l'e-mail est bien parti ou mis en file)
  if (quote && status !== "failed") {
    const data: { status?: string; sentAt?: Date; progress?: number } = {};
    if (input.kind === "quote") {
      data.sentAt = new Date();
      if (quote.status === "nouveau") data.status = "envoye";
    }
    if (progress != null) data.progress = progress;
    if (Object.keys(data).length) await db.quote.update({ where: { id: quote.id }, data });
  }
  if (contact && status !== "failed" && !contact.handled) {
    await db.contactMessage.update({ where: { id: contact.id }, data: { handled: true } });
  }

  return { status, error, id: email.id };
}

/** Enregistre dans l'historique un e-mail automatique déjà envoyé (accusé de réception, confirmation). */
export async function recordAutomaticEmail(data: {
  quoteId?: string;
  contactId?: string;
  kind: EmailKind;
  to: string;
  subject: string;
  body: string;
  messageId: string;
  status: "sent" | "outbox" | "failed";
  attachments?: { filename: string; size: number; contentType?: string }[];
}) {
  await db.emailMessage.create({
    data: {
      direction: "out",
      kind: data.kind,
      quoteId: data.quoteId ?? null,
      contactId: data.contactId ?? null,
      fromEmail: senderAddress,
      toEmail: data.to,
      subject: data.subject,
      body: data.body,
      attachments: data.attachments,
      status: data.status,
      messageId: data.messageId,
    },
  });
}
