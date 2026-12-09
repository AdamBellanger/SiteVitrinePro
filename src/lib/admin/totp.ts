import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { sha256 } from "./crypto";

/**
 * Codes à usage unique basés sur le temps (TOTP, RFC 6238) : compatibles avec Google Authenticator,
 * Microsoft Authenticator, Aegis, 2FAS, Bitwarden, 1Password, NordPass…
 * SHA-1, 6 chiffres, 30 secondes : les paramètres que toutes les applications comprennent.
 */

const STEP_S = 30;
const DIGITS = 6;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buf: Buffer) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(input: string) {
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    value = (value << 5) | ALPHABET.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

/** Secret de 160 bits (taille recommandée par la RFC 4226) */
export function generateTotpSecret() {
  return base32Encode(randomBytes(20));
}

function hotp(secret: Buffer, counter: number) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", secret).update(msg).digest();
  const offset = h[h.length - 1] & 0xf;
  const code = (h.readUInt32BE(offset) & 0x7fffffff) % 10 ** DIGITS;
  return code.toString().padStart(DIGITS, "0");
}

export function totpCounter(now = Date.now()) {
  return Math.floor(now / 1000 / STEP_S);
}

export function generateTotp(secretB32: string, now = Date.now()) {
  return hotp(base32Decode(secretB32), totpCounter(now));
}

/**
 * Vérifie un code (tolérance ± 30 s pour le décalage d'horloge du téléphone).
 * Renvoie le pas de temps accepté, ou null. Un pas ≤ lastCounter est refusé : un code
 * intercepté ne peut pas être rejoué.
 */
export function verifyTotp(secretB32: string, code: string, lastCounter: number | null, now = Date.now()) {
  const digits = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(digits)) return null;
  const secret = base32Decode(secretB32);
  const current = totpCounter(now);
  let match: number | null = null;
  for (const c of [current - 1, current, current + 1]) {
    // Pas de sortie anticipée : même durée quel que soit le pas qui correspond
    if (hotp(secret, c) === digits && (lastCounter === null || c > lastCounter)) match = c;
  }
  return match;
}

export function otpauthUri(secretB32: string, account: string, issuer: string) {
  const label = encodeURIComponent(`${issuer}:${account}`);
  const params = new URLSearchParams({ secret: secretB32, issuer, algorithm: "SHA1", digits: String(DIGITS), period: String(STEP_S) });
  return `otpauth://totp/${label}?${params}`;
}

/* ── Codes de secours ────────────────────────────────────── */

/** 10 codes de 10 caractères (≈ 50 bits chacun), affichés une seule fois, stockés sous forme d'empreinte */
export function generateRecoveryCodes(count = 10) {
  const codes = Array.from({ length: count }, () => {
    const raw = base32Encode(randomBytes(7)).toLowerCase().slice(0, 10);
    return `${raw.slice(0, 5)}-${raw.slice(5)}`;
  });
  return { codes, hashes: codes.map(hashRecoveryCode) };
}

export function normalizeRecoveryCode(code: string) {
  return code.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function hashRecoveryCode(code: string) {
  return sha256(`recovery:${normalizeRecoveryCode(code)}`);
}
