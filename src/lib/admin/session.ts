import "server-only";
import { db } from "@/lib/db";
import { PENDING_DURATION_S, SESSION_DURATION_S, SESSION_IDLE_S, TOKEN_PATTERN } from "./cookies";
import { randomToken, safeEqual, sha256, sign } from "./crypto";
import type { RequestInfo } from "./security-log";

/**
 * Sessions stockées en base : le cookie contient un jeton aléatoire de 256 bits, la base
 * n'en garde que l'empreinte SHA-256. Une session peut donc être fermée à distance
 * (déconnexion, changement de mot de passe, « fermer les autres sessions »).
 */

const TOUCH_EVERY_MS = 5 * 60_000;

export async function createSession(req: RequestInfo) {
  const token = randomToken();
  const now = Date.now();
  await db.adminSession.create({
    data: {
      id: sha256(token),
      expiresAt: new Date(now + SESSION_DURATION_S * 1000),
      ip: req.ip,
      userAgent: req.userAgent.slice(0, 300),
    },
  });
  return token;
}

/** Renvoie l'identifiant de session si le jeton est valide, sinon null (et nettoie la session expirée). */
export async function validateSession(token: string | undefined, now = Date.now()) {
  if (!token || !TOKEN_PATTERN.test(token)) return null;
  const id = sha256(token);
  const session = await db.adminSession.findUnique({ where: { id } });
  if (!session) return null;
  const idle = now - session.lastSeenAt.getTime() > SESSION_IDLE_S * 1000;
  if (session.expiresAt.getTime() <= now || idle) {
    await db.adminSession.deleteMany({ where: { id } });
    return null;
  }
  if (now - session.lastSeenAt.getTime() > TOUCH_EVERY_MS) {
    await db.adminSession.update({ where: { id }, data: { lastSeenAt: new Date(now) } });
  }
  return id;
}

export async function deleteSessionByToken(token: string | undefined) {
  if (token && TOKEN_PATTERN.test(token)) await db.adminSession.deleteMany({ where: { id: sha256(token) } });
}

export async function deleteOtherSessions(currentId: string) {
  const { count } = await db.adminSession.deleteMany({ where: { id: { not: currentId } } });
  return count;
}

/* ── Étape 2FA en attente ───────────────────────────────────
   Après un mot de passe correct, un jeton signé de 5 minutes prouve que l'étape 1 est faite.
   Il est lié à la date du dernier changement de mot de passe : il devient invalide si le
   mot de passe change entre-temps. */

export function createPendingToken(passwordChangedAt: Date, now = Date.now()) {
  const payload = `p1.${Math.floor(now / 1000) + PENDING_DURATION_S}.${randomToken(16)}`;
  return `${payload}.${sign(`${payload}.${passwordChangedAt.getTime()}`)}`;
}

export function verifyPendingToken(token: string | undefined, passwordChangedAt: Date, now = Date.now()) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "p1") return false;
  const payload = parts.slice(0, 3).join(".");
  if (!safeEqual(parts[3], sign(`${payload}.${passwordChangedAt.getTime()}`))) return false;
  const exp = Number(parts[1]);
  return Number.isFinite(exp) && exp > Math.floor(now / 1000);
}
