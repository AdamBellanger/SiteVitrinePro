import "server-only";
import { headers } from "next/headers";

/**
 * Limiteur de débit en mémoire (fenêtre glissante).
 * Suffisant pour un seul conteneur Docker ; à remplacer par Redis si le site tourne un jour sur plusieurs instances.
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, { limit, windowMs }: { limit: number; windowMs: number }) {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false as const, retryAfterMs: windowMs - (now - hits[0]) };
  }
  hits.push(now);
  buckets.set(key, hits);

  // Ménage occasionnel pour ne pas accumuler les anciennes clés
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  }
  return { ok: true as const };
}

/** Remet un compteur à zéro (ex. connexion réussie : seuls les échecs consécutifs comptent). */
export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/**
 * IP du client. Derrière Caddy / Traefik, c'est la DERNIÈRE adresse de X-Forwarded-For qui est
 * fiable (ajoutée par le reverse proxy) : les précédentes peuvent être inventées par le visiteur
 * pour contourner les limites.
 */
export async function getClientIp() {
  const h = await headers();
  const chain = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return (chain?.at(-1) || h.get("x-real-ip") || "inconnue").slice(0, 64);
}
