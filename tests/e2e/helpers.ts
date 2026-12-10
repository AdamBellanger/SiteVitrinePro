import { createHmac } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import Database from "better-sqlite3";
import { expect, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";
import { E2E_PASSWORD, E2E_URL } from "./env";

export { E2E_PASSWORD, E2E_URL };
export const AUTH_STATE = "tests/e2e/.auth/admin.json";
const CREDENTIALS = "tests/e2e/.auth/credentials.json";

/** Accès direct (lecture surtout) à la base de test pour vérifier ce que l'interface a écrit. */
export function e2eDb() {
  return new Database("data/e2e.db");
}

/* ── TOTP calculé indépendamment du code du site (contre-vérification RFC 6238) ── */

function base32(s: string) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0;
  let v = 0;
  const out: number[] = [];
  for (const c of s.replace(/\s/g, "")) {
    v = (v << 5) | A.indexOf(c);
    bits += 5;
    if (bits >= 8) {
      out.push((v >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function totp(secret: string, counter = Math.floor(Date.now() / 30_000)) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", base32(secret)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return ((h.readUInt32BE(o) & 0x7fffffff) % 1e6).toString().padStart(6, "0");
}

type Credentials = { secret: string; recovery: string[]; lastCounter: number };

export function saveCredentials(c: Credentials) {
  writeFileSync(CREDENTIALS, JSON.stringify(c));
}
export function loadCredentials(): Credentials {
  return JSON.parse(readFileSync(CREDENTIALS, "utf8"));
}

/** Code TOTP jamais utilisé (le site refuse de rejouer un code) : attend la fenêtre suivante si besoin. */
export async function freshTotp(creds: Credentials) {
  let counter = Math.floor(Date.now() / 30_000);
  if (counter <= creds.lastCounter) {
    await new Promise((r) => setTimeout(r, 30_000 - (Date.now() % 30_000) + 300));
    counter = Math.floor(Date.now() / 30_000);
  }
  creds.lastCounter = counter;
  saveCredentials(creds);
  return totp(creds.secret, counter);
}

/* ── Connexion ── */

export async function submitPassword(page: Page, password = E2E_PASSWORD, query = "") {
  await page.goto(`/admin/connexion${query}`);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Continuer" }).click();
}

export async function submitCode(page: Page, code: string) {
  await page.getByLabel("Code de double authentification").fill(code);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

/** Contexte navigateur vu comme une IP donnée (derrière Caddy, c'est X-Forwarded-For qui fait foi). */
export async function contextFromIp(browser: Browser, ip: string, options: BrowserContextOptions = {}) {
  return browser.newContext({ ...options, extraHTTPHeaders: { "x-forwarded-for": ip } });
}

/** Une IP de test (plage 198.18.0.0/15) différente à chaque appel : évite les limites anti-spam entre tests. */
export function nextIp() {
  const r = (max: number) => 1 + Math.floor(Math.random() * max);
  return `198.18.${r(254)}.${r(254)}`;
}

/* ── Formulaires publics ── */

export async function submitQuote(page: Page, { name, email, message }: { name: string; email: string; message?: string }) {
  await page.goto("/devis?type=vitrine");
  const main = page.locator("#contenu");
  await main.getByText("Prise de rendez-vous en ligne", { exact: true }).click();
  await main.getByRole("button", { name: "Continuer", exact: true }).last().click();
  for (const t of ["J'ai déjà un logo", "J'ai des idées, il faut les mettre en forme", "J'ai mes photos"]) await main.getByText(t, { exact: true }).click();
  await main.getByRole("button", { name: "Continuer", exact: true }).last().click();
  await main.getByText("Dans le mois", { exact: true }).click();
  await main.getByRole("button", { name: "Continuer", exact: true }).last().click();
  await page.getByLabel("Votre nom").fill(name);
  await page.getByLabel("Votre e-mail").fill(email);
  if (message) await page.getByLabel(/Un mot sur votre projet/).fill(message);
  await main.getByRole("button", { name: "Recevoir mon devis gratuit" }).last().click();
  await page.waitForURL("**/devis/merci", { timeout: 30_000 });
  const number = (await page.getByText(/n° DEV-/).first().textContent())?.match(/DEV-\d{4}-\d{3,}/)?.[0];
  expect(number).toBeTruthy();
  return number!;
}

/* ── Boîte d'envoi locale (data/outbox) ── */

export function outboxFiles(since: number) {
  try {
    return readdirSync("data/outbox")
      .filter((f) => f.endsWith(".html"))
      .map((f) => ({ f, t: statSync(`data/outbox/${f}`).mtimeMs }))
      .filter((x) => x.t >= since)
      .sort((a, b) => b.t - a.t)
      .map((x) => ({ name: x.f, html: readFileSync(`data/outbox/${x.f}`, "utf8") }));
  } catch {
    return [];
  }
}
