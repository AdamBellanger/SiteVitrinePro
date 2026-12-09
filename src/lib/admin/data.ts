import "server-only";
import { db } from "@/lib/db";
import { isQuoteStatus, quoteStatuses, type QuoteStatus } from "@/lib/quote/status";
import { toQuoteView } from "@/lib/quote/view";
import { requireAdmin } from "./auth";

/**
 * Couche d'accès aux données de l'espace admin : chaque fonction vérifie la session
 * avant de lire quoi que ce soit, et ne renvoie que les champs utiles à l'écran.
 */

export async function getQuoteCounts() {
  await requireAdmin();
  const groups = await db.quote.groupBy({ by: ["status"], _count: { _all: true } });
  const counts = Object.fromEntries(quoteStatuses.map((s) => [s.id, 0])) as Record<QuoteStatus, number>;
  for (const g of groups) if (isQuoteStatus(g.status)) counts[g.status] = g._count._all;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return { ...counts, total };
}

export async function listQuotes(status?: QuoteStatus) {
  await requireAdmin();
  return db.quote.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: 500,
    select: {
      id: true,
      number: true,
      createdAt: true,
      status: true,
      projectType: true,
      name: true,
      company: true,
      email: true,
      billing: true,
      total: true,
      min: true,
      max: true,
    },
  });
}

/** Montant des devis acceptés (prestations ponctuelles) et récurrent mensuel accepté */
export async function getAcceptedTotals() {
  await requireAdmin();
  const [oneOff, monthly] = await Promise.all([
    db.quote.aggregate({ where: { status: "accepte", billing: "one-off" }, _sum: { total: true } }),
    db.quote.aggregate({ where: { status: "accepte", billing: "monthly" }, _sum: { total: true } }),
  ]);
  return { oneOff: oneOff._sum.total ?? 0, monthly: monthly._sum.total ?? 0 };
}

export async function getQuoteForAdmin(id: string) {
  await requireAdmin();
  const quote = await db.quote.findUnique({ where: { id } });
  if (!quote) return null;
  return { id: quote.id, updatedAt: quote.updatedAt, notes: quote.notes, view: toQuoteView(quote) };
}

export async function listMessages() {
  await requireAdmin();
  return db.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 500 });
}

export async function countUnhandledMessages() {
  await requireAdmin();
  return db.contactMessage.count({ where: { handled: false } });
}
