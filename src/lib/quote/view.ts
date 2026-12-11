import { getProjectType, pricingConfig, type Billing, type ProjectTypeId } from "@/config/pricing.config";
import type { Quote } from "@/generated/prisma/client";
import type { EstimateLine } from "@/lib/pricing/engine";

/**
 * Devis « lisible » : les identifiants stockés en base sont traduits en libellés.
 * Sert au PDF, aux e-mails et à l'espace admin.
 */
export type QuoteView = {
  number: string;
  createdAt: Date;
  validUntil: Date;
  status: string;
  projectLabel: string;
  /** Délai de réalisation indicatif du type de projet (pricing.config.ts) */
  leadTime: string;
  deadlineLabel: string;
  budgetLabel: string | null;
  client: { name: string; email: string; phone: string | null; company: string | null };
  message: string | null;
  billing: Billing;
  lines: EstimateLine[];
  subtotal: number;
  multiplier: number;
  total: number;
  min: number;
  max: number;
  deposit: number;
  /** Acceptation en ligne (tampon sur le PDF) */
  accepted: { at: Date; name: string | null } | null;
};

export function toQuoteView(quote: Quote): QuoteView {
  return {
    number: quote.number,
    createdAt: quote.createdAt,
    validUntil: quote.validUntil,
    status: quote.status,
    projectLabel: getProjectType(quote.projectType as ProjectTypeId).label,
    leadTime: getProjectType(quote.projectType as ProjectTypeId).leadTime,
    deadlineLabel: pricingConfig.deadlines.find((d) => d.id === quote.deadline)?.label ?? quote.deadline,
    budgetLabel: quote.budget ? (pricingConfig.budgets.find((b) => b.id === quote.budget)?.label ?? quote.budget) : null,
    client: { name: quote.name, email: quote.email, phone: quote.phone, company: quote.company },
    message: quote.message,
    billing: quote.billing as Billing,
    lines: quote.lines as EstimateLine[],
    subtotal: quote.subtotal,
    multiplier: quote.multiplier,
    total: quote.total,
    min: quote.min,
    max: quote.max,
    deposit: quote.deposit,
    accepted: quote.acceptedAt ? { at: quote.acceptedAt, name: quote.acceptedName } : null,
  };
}

/** Prénom pour les formules de politesse (« Bonjour Marie, ») */
export function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

export function formatDateFr(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(date);
}
