"use server";

import { getProjectType } from "@/config/pricing.config";
import { computeEstimate, hasContentStep, type Estimate } from "@/lib/pricing/engine";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { contentStepSchema, quoteRequestSchema, type QuoteRequestInput } from "@/lib/validation/quote";

export type SubmitQuoteResult =
  | {
      ok: true;
      /** Numéro de devis (DEV-AAAA-NNN), attribué à l'enregistrement en base (jalon 4) */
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

  // 5. Jalon 4 : enregistrement en base, numéro DEV-AAAA-NNN, PDF, e-mails client + notification
  console.info("[devis] nouvelle demande", {
    type: data.projectType,
    email: data.contact.email,
    fourchette: `${estimate.min}-${estimate.max}`,
  });

  return {
    ok: true,
    reference: null,
    projectLabel: getProjectType(data.projectType).label,
    estimate: { lines: estimate.lines, min: estimate.min, max: estimate.max, billing: estimate.billing },
  };
}
