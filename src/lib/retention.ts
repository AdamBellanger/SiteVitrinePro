import "server-only";
import { sweepOrphanAttachments } from "@/lib/client-mail/inbox";
import { db } from "@/lib/db";

/**
 * Durées de conservation annoncées dans la politique de confidentialité (/confidentialite).
 * Une demande sans suite (devis non accepté, message de contact) est supprimée 3 ans après
 * le dernier échange. Les devis acceptés concernent des clients : ils relèvent de la durée
 * de la relation commerciale + 5 ans et ne sont pas supprimés automatiquement.
 */
export const RETENTION_YEARS_PROSPECT = 3;
export const RETENTION_YEARS_SECURITY_LOG = 1;

const DAY = 24 * 60 * 60 * 1000;
let lastRun = 0;

/** Supprime les données arrivées au terme de leur durée de conservation (au plus une fois par jour). */
export async function purgeExpiredData(now = new Date()) {
  if (now.getTime() - lastRun < DAY) return null;
  lastRun = now.getTime();

  const limit = new Date(now);
  limit.setFullYear(limit.getFullYear() - RETENTION_YEARS_PROSPECT);

  const logLimit = new Date(now);
  logLimit.setFullYear(logLimit.getFullYear() - RETENTION_YEARS_SECURITY_LOG);

  const [quotes, messages] = await Promise.all([
    db.quote.deleteMany({ where: { status: { not: "accepte" }, updatedAt: { lt: limit } } }),
    db.contactMessage.deleteMany({ where: { createdAt: { lt: limit } } }),
    // Journal de sécurité (adresses IP) : 1 an ; sessions expirées : dès que possible
    db.securityEvent.deleteMany({ where: { createdAt: { lt: logLimit } } }),
    db.adminSession.deleteMany({ where: { expiresAt: { lt: now } } }),
  ]);
  // Pièces jointes des échanges supprimés en cascade
  await sweepOrphanAttachments();
  if (quotes.count || messages.count) {
    console.info(`[rgpd] purge : ${quotes.count} devis et ${messages.count} messages de plus de ${RETENTION_YEARS_PROSPECT} ans supprimés`);
  }
  return { quotes: quotes.count, messages: messages.count };
}
