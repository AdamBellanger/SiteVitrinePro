"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "@/lib/validation/zod";
import {
  confirmTotpSetup,
  passwordProblem,
  regenerateRecoveryCodes,
  resetTotp,
  setPassword,
  startTotpSetup,
  verifySecondFactor,
} from "@/lib/admin/account";
import { getRequestInfo, requireAdmin, SECURITY_PATH } from "@/lib/admin/auth";
import { verifyPassword } from "@/lib/admin/crypto";
import { alert, loginBlocked, logEvent, recordFailure, type SecurityEventType } from "@/lib/admin/security-log";
import { deleteOtherSessions } from "@/lib/admin/session";
import { db } from "@/lib/db";

/**
 * Actions de la page Sécurité. Toute opération sensible redemande une preuve
 * (mot de passe et/ou code 2FA) : une session volée ne suffit pas à prendre le contrôle du compte.
 */

export type SecurityState = { ok?: boolean; error?: string; codes?: string[]; message?: string } | undefined;

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

/** Journalise tout de suite (visible au rechargement), alerte par e-mail après la réponse */
async function done(type: SecurityEventType, req: Awaited<ReturnType<typeof getRequestInfo>>, detail?: string) {
  await logEvent(type, req, detail);
  after(() => alert(type, req));
  revalidatePath(SECURITY_PATH);
}

/** Vérifie mot de passe et/ou second facteur ; un échec compte comme une tentative de connexion ratée. */
async function reauth(formData: FormData, { password, code }: { password: boolean; code: boolean }) {
  const session = await requireAdmin({ allowWithout2fa: !code });
  const req = await getRequestInfo();
  if (await loginBlocked(req.ip)) return { error: "Trop de tentatives. Réessayez dans 15 minutes." } as const;
  if (password && !(await verifyPassword(str(formData.get("current")).slice(0, 256), session.account.passwordHash))) {
    await recordFailure("login_fail", req);
    return { error: "Mot de passe actuel incorrect." } as const;
  }
  if (code && !(await verifySecondFactor(session.account, str(formData.get("code"))))) {
    await recordFailure("totp_fail", req);
    return { error: "Code de double authentification incorrect ou déjà utilisé." } as const;
  }
  return { session, req } as const;
}

/* ── Double authentification ─────────────────────────────── */

export async function beginTotpSetup() {
  const { twoFactor } = await requireAdmin({ allowWithout2fa: true });
  if (!twoFactor) await startTotpSetup();
  revalidatePath(SECURITY_PATH);
}

export async function confirmTotp(_: SecurityState, formData: FormData): Promise<SecurityState> {
  const { account, twoFactor } = await requireAdmin({ allowWithout2fa: true });
  if (twoFactor) return { error: "La double authentification est déjà active." };
  const req = await getRequestInfo();
  if (await loginBlocked(req.ip)) return { error: "Trop de tentatives. Réessayez dans 15 minutes." };
  const codes = await confirmTotpSetup(account, str(formData.get("code")).slice(0, 16));
  if (!codes) {
    await recordFailure("totp_fail", req);
    return { error: "Code incorrect. Vérifiez l'heure de votre téléphone et saisissez le code affiché maintenant." };
  }
  await done("totp_enabled", req);
  return { ok: true, codes };
}

export async function newRecoveryCodes(_: SecurityState, formData: FormData): Promise<SecurityState> {
  const r = await reauth(formData, { password: false, code: true });
  if ("error" in r) return { error: r.error };
  const codes = await regenerateRecoveryCodes();
  await done("recovery_regenerated", r.req);
  return { ok: true, codes };
}

export async function resetTwoFactor(_: SecurityState, formData: FormData): Promise<SecurityState> {
  const r = await reauth(formData, { password: true, code: true });
  if ("error" in r) return { error: r.error };
  await resetTotp();
  await done("totp_reset", r.req);
  return { ok: true };
}

/* ── Mot de passe ────────────────────────────────────────── */

export async function changePassword(_: SecurityState, formData: FormData): Promise<SecurityState> {
  const next = str(formData.get("next"));
  if (next !== str(formData.get("confirm"))) return { error: "Les deux nouveaux mots de passe ne correspondent pas." };
  const problem = passwordProblem(next, str(formData.get("current")));
  if (problem) return { error: problem };

  const r = await reauth(formData, { password: true, code: true });
  if ("error" in r) return { error: r.error };
  await setPassword(next);
  const closed = await deleteOtherSessions(r.session.sessionId);
  await done("password_changed", r.req, closed ? `${closed} autre(s) session(s) fermée(s)` : undefined);
  return { ok: true, message: "Mot de passe modifié. Les autres sessions ont été fermées." };
}

/* ── Sessions ────────────────────────────────────────────── */

const idSchema = z.string().regex(/^[a-f0-9]{64}$/);

export async function revokeSession(formData: FormData) {
  const { sessionId } = await requireAdmin({ allowWithout2fa: true });
  const id = idSchema.parse(formData.get("id"));
  if (id === sessionId) return;
  await db.adminSession.deleteMany({ where: { id } });
  await done("sessions_revoked", await getRequestInfo(), "1 session");
}

export async function revokeOtherSessions() {
  const { sessionId } = await requireAdmin({ allowWithout2fa: true });
  const count = await deleteOtherSessions(sessionId);
  await done("sessions_revoked", await getRequestInfo(), `${count} session(s)`);
}
