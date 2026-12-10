import "server-only";
import { safeEqual, secretConfigured, sign } from "@/lib/admin/crypto";
import { site } from "@/content/site";

/**
 * Lien d'acceptation en ligne d'un devis : /devis/accepter/<id>.<signature>
 * La signature (HMAC-SHA256, clé dérivée d'ADMIN_SESSION_SECRET) empêche de fabriquer un lien
 * pour un autre devis. Le même lien est régénéré à chaque envoi (devis, relance) : rien à stocker.
 * Il cesse de fonctionner à la date de validité du devis, ou s'il est refusé ou supprimé.
 */

const PURPOSE = "acceptation-devis";

export function acceptToken(quoteId: string) {
  return `${quoteId}.${sign(`accept:${quoteId}`, PURPOSE)}`;
}

export function acceptUrl(quoteId: string) {
  return `${site.url}/devis/accepter/${acceptToken(quoteId)}`;
}

/** Renvoie l'identifiant du devis si le lien est authentique, sinon null */
export function parseAcceptToken(token: string) {
  if (!secretConfigured() || token.length > 200) return null;
  const [id, signature, extra] = token.split(".");
  if (!id || !signature || extra !== undefined || !/^[a-z0-9]{10,40}$/i.test(id)) return null;
  return safeEqual(signature, sign(`accept:${id}`, PURPOSE)) ? id : null;
}

export function acceptAvailable() {
  return secretConfigured();
}
