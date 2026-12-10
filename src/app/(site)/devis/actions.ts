"use server";

import { after } from "next/server";
import { getProjectType } from "@/config/pricing.config";
import { site } from "@/content/site";
import { QuoteAdminEmail } from "@/emails/quote-admin";
import { QuoteClientEmail } from "@/emails/quote-client";
import { recordAutomaticEmail, newMessageId } from "@/lib/client-mail/send";
import { notifyAddress, senderAddress, sendMail } from "@/lib/mail";
import { computeEstimate, hasContentStep, type Estimate } from "@/lib/pricing/engine";
import { quotePdfFilename, renderQuotePdf } from "@/lib/quote/pdf";
import { createQuote } from "@/lib/quote/store";
import { toQuoteView, type QuoteView } from "@/lib/quote/view";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { purgeExpiredData } from "@/lib/retention";
import { contentStepSchema, quoteRequestSchema, type QuoteRequestInput } from "@/lib/validation/quote";

export type SubmitQuoteResult =
  | {
      ok: true;
      /** Numéro de devis (DEV-AAAA-NNN), attribué à l'enregistrement en base */
      reference: string | null;
      projectLabel: string;
      estimate: Pick<Estimate, "lines" | "min" | "max" | "billing">;
    }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export async function submitQuote(input: QuoteRequestInput): Promise<SubmitQuoteResult> {
  // 1. Pot de miel : le robot croit avoir réussi, rien n'est traité
  if (input.contact?.website) {
    return { ok: true, reference: null, projectLabel: "", estimate: { lines: [], min: 0, max: 0, billing: "one-off" } };
  }

  // 2. Limitation : 3 demandes par tranche de 10 minutes et par adresse IP
  const ip = await getClientIp();
  if (!rateLimit(`quote:${ip}`, { limit: 3, windowMs: 10 * 60_000 }).ok) {
    return {
      ok: false,
      message: "Plusieurs demandes ont été envoyées en peu de temps. Merci de réessayer dans quelques minutes.",
    };
  }

  // 3. Validation serveur complète
  const parsed = quoteRequestSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, message: "Certaines informations sont à vérifier.", fieldErrors };
  }
  const data = parsed.data;

  if (hasContentStep(data.projectType) && !contentStepSchema.safeParse({ content: data.content }).success) {
    return { ok: false, message: "Merci de répondre aux questions sur le contenu (étape 3)." };
  }

  // 4. Le prix est recalculé ici, à partir de la configuration serveur
  const estimate = computeEstimate({
    projectType: data.projectType,
    features: data.features,
    content: data.content,
    deadline: data.deadline,
  });

  // 5. Enregistrement + numéro DEV-AAAA-NNN (dans une transaction)
  let view: QuoteView;
  let quoteId: string;
  try {
    const quote = await createQuote(data, estimate);
    quoteId = quote.id;
    view = toQuoteView(quote);
  } catch (error) {
    console.error("[devis] enregistrement impossible", error);
    return {
      ok: false,
      message: `Votre demande n'a pas pu être enregistrée, désolé. Réessayez dans un instant ou écrivez-moi à ${site.contact.email}.`,
    };
  }

  // 6. PDF + e-mails après la réponse : le visiteur n'attend pas. La demande étant déjà
  //    enregistrée, un e-mail en échec ne fait rien perdre (elle reste visible dans l'admin).
  after(() => deliverQuote(quoteId, view));
  // Durées de conservation RGPD : nettoyage des anciennes demandes (au plus une fois par jour)
  after(() => purgeExpiredData().catch((error) => console.error("[rgpd] purge en échec", error)));

  return {
    ok: true,
    reference: view.number,
    projectLabel: getProjectType(data.projectType).label,
    estimate: { lines: estimate.lines, min: estimate.min, max: estimate.max, billing: estimate.billing },
  };
}

async function deliverQuote(quoteId: string, quote: QuoteView) {
  let attachments: { filename: string; content: Buffer; contentType: string }[] = [];
  try {
    attachments = [{ filename: quotePdfFilename(quote), content: await renderQuotePdf(quote), contentType: "application/pdf" }];
  } catch (error) {
    console.error(`[devis] ${quote.number} : génération du PDF impossible`, error);
  }

  const clientSubject = `Votre devis ${quote.number} : ${quote.projectLabel}`;
  const messageId = newMessageId();
  const results = await Promise.allSettled([
    sendMail({
      to: quote.client.email,
      replyTo: senderAddress,
      subject: clientSubject,
      react: QuoteClientEmail({ quote }),
      attachments,
      messageId,
    }),
    sendMail({
      to: notifyAddress,
      replyTo: quote.client.email,
      subject: `[Devis ${quote.number}] ${quote.projectLabel} · ${quote.client.name}`,
      react: QuoteAdminEmail({ quote }),
      attachments,
    }),
  ]);
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[devis] ${quote.number} : e-mail ${i === 0 ? "client" : "notification"} en échec`, r.reason);
  });

  // Historique des échanges visible dans l'admin
  const sent = results[0];
  await recordAutomaticEmail({
    quoteId,
    kind: "auto",
    to: quote.client.email,
    subject: clientSubject,
    body: "Accusé de réception automatique : estimation détaillée et devis PDF envoyés au client dès sa demande.",
    messageId,
    status: sent.status === "rejected" ? "failed" : sent.value.delivered ? "sent" : "outbox",
    attachments: attachments.map((a) => ({ filename: a.filename, size: a.content.length, contentType: a.contentType })),
  }).catch((error) => console.error("[devis] historique non enregistré", error));
}
