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

/** IP du client, transmise par le reverse proxy (Caddy / Traefik) */
export async function getClientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
