import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Session de l'espace admin : un cookie signé (HMAC-SHA256) contenant sa date d'expiration.
 * Pas de base de données nécessaire. La clé de signature dérive à la fois d'ADMIN_SESSION_SECRET
 * et du mot de passe : changer l'un ou l'autre déconnecte toutes les sessions ouvertes.
 *
 * Ce module n'utilise que node:crypto, il peut être importé par le proxy comme par le serveur.
 */

export const SESSION_COOKIE = "admin_session";
export const SESSION_DURATION_S = 8 * 60 * 60; // 8 h

const MIN_SECRET_LENGTH = 32;

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= MIN_SECRET_LENGTH);
}

function signingKey() {
  return createHash("sha256")
    .update(`${process.env.ADMIN_SESSION_SECRET}\u0000${process.env.ADMIN_PASSWORD}`)
    .digest();
}

function sign(payload: string) {
  return createHmac("sha256", signingKey()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  // Comparaison à durée constante, sur des empreintes de même longueur
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(candidate: string) {
  if (!adminConfigured()) return false;
  return safeEqual(candidate, process.env.ADMIN_PASSWORD!);
}

export function createSessionToken(now = Date.now()) {
  const expires = Math.floor(now / 1000) + SESSION_DURATION_S;
  const payload = `v1.${expires}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined, now = Date.now()) {
  if (!token || !adminConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const [version, expires, signature] = parts;
  if (!safeEqual(signature, sign(`${version}.${expires}`))) return false;
  const exp = Number(expires);
  return Number.isFinite(exp) && exp > Math.floor(now / 1000);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/admin",
  maxAge: SESSION_DURATION_S,
};
