"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "@/lib/validation/zod";
import { adminAvailable, checkLoginPassword, getAccount, totpEnabled, verifySecondFactor } from "@/lib/admin/account";
import { getAdminSession, getRequestInfo, LOGIN_PATH, requireAdmin, SECURITY_PATH } from "@/lib/admin/auth";
import { PENDING_COOKIE, pendingCookieOptions, SESSION_COOKIE, sessionCookieOptions } from "@/lib/admin/cookies";
import { alert, loginBlocked, logEvent, recordFailure, type RequestInfo } from "@/lib/admin/security-log";
import { createPendingToken, createSession, deleteSessionByToken, verifyPendingToken } from "@/lib/admin/session";
import { sweepOrphanAttachments } from "@/lib/client-mail/inbox";
import { db } from "@/lib/db";
import { quoteStatuses } from "@/lib/quote/status";

/* ── Connexion (mot de passe, puis code de double authentification) ── */

export type LoginState = { step: "password" | "code"; error?: string } | undefined;

/**
 * N'accepte qu'un chemin interne à l'espace admin (évite les redirections ouvertes
 * vers un autre site : //evil.com, /\evil.com, https://…).
 */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  const ok = /^\/admin(\/[A-Za-z0-9_-]+)*\/?(\?[A-Za-z0-9=&_%-]*)?$/.test(next) && !next.startsWith(LOGIN_PATH);
  return ok ? next : "/admin";
}

const BLOCKED = {
  ip: "Trop de tentatives. Réessayez dans 15 minutes.",
  global: "Connexion temporairement fermée après de nombreuses tentatives. Réessayez dans une heure.",
};

async function openSession(req: RequestInfo, method: "password" | "totp" | "recovery", firstLogin = false) {
  const jar = await cookies();
  jar.delete({ name: PENDING_COOKIE, path: pendingCookieOptions.path });
  jar.set(SESSION_COOKIE, await createSession(req), sessionCookieOptions);
  const detail = { password: "mot de passe seul (2FA à activer)", totp: "mot de passe + application", recovery: "mot de passe + code de secours" }[method];
  await logEvent("login_ok", req, detail);
  after(async () => {
    if (firstLogin) await alert("account_created", req);
    await alert(method === "recovery" ? "recovery_used" : "login_ok", req);
  });
}

export async function login(prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!(await adminAvailable())) return { step: "password", error: "L'espace admin n'est pas configuré sur ce serveur." };
  const req = await getRequestInfo();
  const step = formData.get("step") === "code" ? "code" : "password";

  const blocked = await loginBlocked(req.ip);
  if (blocked) return { step, error: BLOCKED[blocked] };

  const jar = await cookies();

  if (step === "code") {
    const account = await getAccount();
    if (!account || !verifyPendingToken(jar.get(PENDING_COOKIE)?.value, account.passwordChangedAt)) {
      return { step: "password", error: "Étape expirée : saisissez à nouveau votre mot de passe." };
    }
    const code = formData.get("code");
    const method = typeof code === "string" ? await verifySecondFactor(account, code) : null;
    if (!method) {
      await recordFailure("totp_fail", req);
      return { step: "code", error: "Code incorrect ou déjà utilisé." };
    }
    await openSession(req, method);
    redirect(safeNext(formData.get("suite")));
  }

  const password = formData.get("password");
  const { account, created } = typeof password === "string" ? await checkLoginPassword(password) : { account: null, created: false };
  if (!account) {
    console.warn(`[admin] échec de connexion depuis ${req.ip}`);
    await recordFailure("login_fail", req);
    return { step: "password", error: "Mot de passe incorrect." };
  }
  if (created) await logEvent("account_created", req);

  if (totpEnabled(account)) {
    jar.set(PENDING_COOKIE, createPendingToken(account.passwordChangedAt), pendingCookieOptions);
    return { step: "code" };
  }
  // 2FA pas encore activée : session ouverte, mais seule la page Sécurité est accessible
  await openSession(req, "password", created);
  redirect(SECURITY_PATH);
}

export async function logout() {
  const jar = await cookies();
  const session = await getAdminSession();
  for (const c of jar.getAll(SESSION_COOKIE)) await deleteSessionByToken(c.value);
  jar.delete({ name: SESSION_COOKIE, path: sessionCookieOptions.path });
  if (session) await logEvent("logout", await getRequestInfo());
  redirect(LOGIN_PATH);
}

/* ── Devis ───────────────────────────────────────────────── */

const idSchema = z.string().min(1).max(64);
const statusSchema = z.enum(quoteStatuses.map((s) => s.id) as [string, ...string[]]);

export async function setQuoteStatus(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  const status = statusSchema.parse(formData.get("status"));
  await db.quote.update({ where: { id }, data: { status } });
  revalidatePath("/admin", "layout");
}

export type NotesState = { ok: boolean; savedAt?: number; error?: string } | undefined;

export async function saveQuoteNotes(_: NotesState, formData: FormData): Promise<NotesState> {
  await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  const notes = z.string().max(10_000, "Notes trop longues (10 000 caractères maximum).").safeParse(formData.get("notes") ?? "");
  if (!notes.success) return { ok: false, error: notes.error.issues[0]?.message };
  await db.quote.update({ where: { id }, data: { notes: notes.data.trim() || null } });
  revalidatePath("/admin", "layout");
  return { ok: true, savedAt: Date.now() };
}

/** Suppression définitive (droit à l'effacement RGPD, demande de test, doublon…) */
export async function deleteQuote(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  await db.quote.delete({ where: { id } }); // e-mails supprimés en cascade
  after(() => sweepOrphanAttachments());
  revalidatePath("/admin", "layout");
  redirect("/admin");
}

/* ── Messages de contact ─────────────────────────────────── */

export async function setMessageHandled(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  const handled = formData.get("handled") === "true";
  await db.contactMessage.update({ where: { id }, data: { handled } });
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  await db.contactMessage.delete({ where: { id } }); // e-mails supprimés en cascade
  after(() => sweepOrphanAttachments());
  revalidatePath("/admin", "layout");
  redirect("/admin/messages");
}
