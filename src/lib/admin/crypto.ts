import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/**
 * Primitives cryptographiques de l'espace admin (node:crypto uniquement, aucune dépendance).
 * - mots de passe : scrypt (N = 2^15, r = 8, p = 1), sel aléatoire de 16 octets ;
 * - secret TOTP : chiffré en AES-256-GCM avec une clé dérivée d'ADMIN_SESSION_SECRET (HKDF) ;
 * - jetons : 32 octets aléatoires, seule leur empreinte SHA-256 est stockée.
 */

export const MIN_SECRET_LENGTH = 32;

export function secretConfigured() {
  return (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= MIN_SECRET_LENGTH;
}

function masterSecret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < MIN_SECRET_LENGTH) throw new Error("ADMIN_SESSION_SECRET manquant ou trop court (32 caractères minimum).");
  return s;
}

/** Clé dédiée à un usage (séparation des clés : chiffrement ≠ signature) */
function deriveKey(purpose: string) {
  return Buffer.from(hkdfSync("sha256", masterSecret(), "adam-bellanger-admin", purpose, 32));
}

/* ── Mots de passe ───────────────────────────────────────── */

const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function scryptAsync(password: string, salt: Buffer, length: number, params: typeof SCRYPT) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, length, params, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64, SCRYPT);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [alg, n, r, p, salt, hash] = stored.split("$");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const actual = await scryptAsync(password, Buffer.from(salt, "base64url"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: SCRYPT.maxmem,
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Comparaison à durée constante de deux chaînes quelconques */
export function safeEqual(a: string, b: string) {
  return timingSafeEqual(sha256(a, "buffer"), sha256(b, "buffer"));
}

/* ── Jetons et empreintes ────────────────────────────────── */

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(value: string): string;
export function sha256(value: string, as: "buffer"): Buffer;
export function sha256(value: string, as?: "buffer"): string | Buffer {
  const h = createHash("sha256").update(value);
  return as === "buffer" ? h.digest() : h.digest("hex");
}

export function sign(payload: string, purpose = "signature") {
  return createHmac("sha256", deriveKey(purpose)).update(payload).digest("base64url");
}

/* ── Chiffrement (secret TOTP) ───────────────────────────── */

export function encrypt(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveKey("chiffrement-totp"), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return `v1.${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${data.toString("base64url")}`;
}

export function decrypt(payload: string) {
  const [v, iv, tag, data] = payload.split(".");
  if (v !== "v1" || !iv || !tag || !data) throw new Error("Donnée chiffrée invalide");
  const decipher = createDecipheriv("aes-256-gcm", deriveKey("chiffrement-totp"), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
}
