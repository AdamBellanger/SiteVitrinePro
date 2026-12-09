import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { getClientIp } from "@/lib/rate-limit";
import { getAccount, totpEnabled } from "./account";
import { SESSION_COOKIE } from "./cookies";
import type { RequestInfo } from "./security-log";
import { validateSession } from "./session";

export const LOGIN_PATH = "/admin/connexion";
export const SECURITY_PATH = "/admin/securite";

/**
 * Session admin de la requête en cours (mémorisée pendant un rendu), ou null.
 * `connection()` : la vérification se fait toujours à la requête, jamais dans un préchargement.
 */
export const getAdminSession = cache(async () => {
  // Tous les cookies de ce nom sont essayés : un cookie parasite ne peut pas masquer la vraie session
  const tokens = (await cookies()).getAll(SESSION_COOKIE).slice(0, 3).map((c) => c.value);
  await connection();
  let sessionId: string | null = null;
  for (const token of tokens) {
    sessionId ??= await validateSession(token);
  }
  if (!sessionId) return null;
  const account = await getAccount();
  if (!account) return null;
  return { sessionId, account, twoFactor: totpEnabled(account) };
});

/**
 * Garde-fou de la couche d'accès aux données : à appeler dans chaque page, action serveur
 * et route de l'espace admin (le proxy n'est qu'un premier filtre).
 * La double authentification est obligatoire : tant qu'elle n'est pas activée, seule
 * la page Sécurité est accessible.
 */
export async function requireAdmin({ allowWithout2fa = false } = {}) {
  const session = await getAdminSession();
  if (!session) redirect(LOGIN_PATH);
  if (!session.twoFactor && !allowWithout2fa) redirect(SECURITY_PATH);
  return session;
}

export async function getRequestInfo(): Promise<RequestInfo> {
  const ua = (await headers()).get("user-agent") ?? "";
  return { ip: await getClientIp(), userAgent: ua.slice(0, 300) };
}
