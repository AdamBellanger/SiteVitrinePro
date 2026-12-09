import "server-only";
import { pricingConfig } from "@/config/pricing.config";
import type { Quote } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { Estimate } from "@/lib/pricing/engine";
import type { QuoteRequest } from "@/lib/validation/quote";

/** DEV-2026-001 : préfixe, année, numéro sur 3 chiffres (4 au-delà de 999). */
export function formatQuoteNumber(year: number, sequence: number) {
  return `DEV-${year}-${String(sequence).padStart(3, "0")}`;
}

/**
 * Enregistre la demande et lui attribue son numéro, dans une même transaction :
 * deux demandes simultanées ne peuvent pas obtenir le même numéro, et un échec
 * n'« consomme » pas de numéro (numérotation continue, sans trou).
 */
export async function createQuote(data: QuoteRequest, estimate: Estimate, now = new Date()): Promise<Quote> {
  const year = now.getFullYear();
  const validUntil = new Date(now);
  validUntil.setDate(validUntil.getDate() + pricingConfig.quoteValidityDays);

  return db.$transaction(async (tx) => {
    const counter = await tx.quoteCounter.upsert({
      where: { year },
      create: { year, value: 1 },
      update: { value: { increment: 1 } },
    });

    return tx.quote.create({
      data: {
        number: formatQuoteNumber(year, counter.value),
        createdAt: now,
        validUntil,
        projectType: data.projectType,
        features: data.features,
        content: data.content ?? undefined,
        deadline: data.deadline,
        budget: data.budget ?? null,
        name: data.contact.name,
        email: data.contact.email,
        phone: data.contact.phone || null,
        company: data.contact.company || null,
        message: data.contact.message || null,
        billing: estimate.billing,
        lines: estimate.lines,
        subtotal: estimate.subtotal,
        multiplier: estimate.multiplier,
        total: estimate.total,
        min: estimate.min,
        max: estimate.max,
        deposit: estimate.deposit,
      },
    });
  });
}
