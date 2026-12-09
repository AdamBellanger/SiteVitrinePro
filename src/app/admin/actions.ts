"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { LOGIN_PATH, requireAdmin } from "@/lib/admin/auth";
import { adminConfigured, checkPassword, createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { quoteStatuses } from "@/lib/quote/status";
import { getClientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";

/* ── Connexion ───────────────────────────────────────────── */

export type LoginState = { error?: string } | undefined;

/** N'accepte qu'un retour vers l'espace admin (évite les redirections ouvertes vers un autre site). */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith(LOGIN_PATH) ? next : "/admin";
}

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "L'espace admin n'est pas configuré sur ce serveur." };

  const ip = await getClientIp();
  const key = `admin-login:${ip}`;
  if (!rateLimit(key, { limit: 5, windowMs: 15 * 60_000 }).ok) {
    return { error: "Trop de tentatives. Réessayez dans 15 minutes." };
  }

  const password = formData.get("password");
  if (typeof password !== "string" || !checkPassword(password)) {
    console.warn(`[admin] échec de connexion depuis ${ip}`);
    return { error: "Mot de passe incorrect." };
  }

  resetRateLimit(key);
  (await cookies()).set(SESSION_COOKIE, createSessionToken(), sessionCookieOptions);
  redirect(safeNext(formData.get("suite")));
}

export async function logout() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: sessionCookieOptions.path });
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
  await db.quote.delete({ where: { id } });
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
  await db.contactMessage.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}
