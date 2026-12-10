import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import {
  AUTH_STATE,
  E2E_PASSWORD,
  E2E_URL,
  e2eDb,
  freshTotp,
  loadCredentials,
  nextIp,
  submitCode,
  submitPassword,
  submitQuote,
} from "./helpers";

/**
 * Test d'intrusion de l'espace admin : accès sans session, injections SQL, XSS stocké, CSRF,
 * vol et fixation de session, rejeu de code 2FA, redirections ouvertes, changement de mot de
 * passe, force brute, en-têtes HTTP. Exécuté en dernier (il ferme les sessions et bloque des IP).
 */
test.describe.configure({ mode: "serial" });

const SESSION = "__Host-admin_session";
const creds = () => loadCredentials();
let recoveryIndex = 0;
const nextRecovery = () => creds().recovery[recoveryIndex++];

async function fresh(browser: Browser, opts: { auth?: boolean } = {}): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({
    extraHTTPHeaders: { "x-forwarded-for": nextIp() },
    ...(opts.auth ? { storageState: AUTH_STATE } : {}),
  });
  return { ctx, page: await ctx.newPage() };
}

async function fullLogin(page: Page, code: string, query = "") {
  await submitPassword(page, E2E_PASSWORD, query);
  await submitCode(page, code);
  await page.waitForURL((u) => !u.pathname.includes("connexion"));
}

test("sans session : admin, PDF et pièces jointes inaccessibles", async ({ browser }) => {
  const { ctx, page } = await fresh(browser);
  for (const path of ["/admin", "/admin/messages", "/admin/securite", "/admin/devis/abc"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/admin\/connexion/);
  }
  for (const path of ["/admin/devis/abc/pdf", "/admin/pieces-jointes/abc/def"]) {
    const res = await ctx.request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(307);
    expect(res.headers().location).toContain("/admin/connexion");
  }
  await ctx.close();
});

test("en-têtes de sécurité HTTP", async ({ request }) => {
  for (const path of ["/", "/admin/connexion"]) {
    const h = (await request.get(path)).headers();
    expect(h["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["strict-transport-security"]).toBeTruthy();
    expect(h["referrer-policy"]).toBeTruthy();
    expect(h["x-powered-by"]).toBeUndefined();
  }
  const admin = (await request.get("/admin/connexion")).headers();
  expect(admin["cache-control"]).toContain("no-store");
  expect(admin["x-robots-tag"]).toContain("noindex");
  expect((await request.post("/admin/devis/x/pdf")).status()).toBe(405);
});

test("injection SQL dans le mot de passe : refusée", async ({ browser }) => {
  for (const payload of ["' OR '1'='1", "' OR 1=1--", "admin'--", '" OR ""="', "'; DROP TABLE Quote;--"]) {
    const { ctx, page } = await fresh(browser);
    await submitPassword(page, payload);
    await expect(page.getByText("Mot de passe incorrect.")).toBeVisible();
    expect(await ctx.cookies()).not.toContainEqual(expect.objectContaining({ name: SESSION }));
    await ctx.close();
  }
});

test("URL et filtres piégés : introuvable, aucune fuite, base intacte", async ({ browser }) => {
  const { ctx, page } = await fresh(browser, { auth: true });
  const db = e2eDb();
  const count = () => (db.prepare("select count(*) n from Quote").get() as { n: number }).n;
  const before = count();
  for (const path of ["/admin/devis/1'%20OR%20'1'='1", "/admin/devis/'%20UNION%20SELECT%20*%20FROM%20AdminAccount--", "/admin/devis/..%2F..%2F.env/pdf", "/admin/devis/%27%20OR%201=1--/pdf"]) {
    const res = await ctx.request.get(path);
    const body = await res.text();
    expect(res.status() === 404 || /Introuvable/.test(body), path).toBe(true);
    expect(body).not.toMatch(/scrypt\$|passwordHash|totpSecret|ADMIN_/);
  }
  await page.goto(`/admin?statut=${encodeURIComponent("nouveau' OR 1=1--")}`);
  await expect(page.getByRole("heading", { name: "Demandes de devis" })).toBeVisible();
  expect(count()).toBe(before);
  db.close();
  await ctx.close();
});

test("XSS stocké : les données des clients s'affichent comme du texte", async ({ browser }) => {
  const xss = `<img src=x onerror="alert(1)"><script>alert(2)</script>`;
  const pub = await fresh(browser);
  const number = await submitQuote(pub.page, { name: `Pirate ${xss}`.slice(0, 100), email: "pirate@client.test", message: xss });
  await pub.ctx.close();

  const { ctx, page } = await fresh(browser, { auth: true });
  let dialogs = 0;
  page.on("dialog", (d) => {
    dialogs++;
    void d.dismiss();
  });
  const db = e2eDb();
  const id = (db.prepare("select id from Quote where number = ?").get(number) as { id: string }).id;
  db.close();
  await page.goto("/admin");
  await page.goto(`/admin/devis/${id}`);
  await page.waitForTimeout(500);
  expect(dialogs).toBe(0);
  await expect(page.locator("img[src='x']")).toHaveCount(0);
  await expect(page.getByText("<script>alert(2)</script>").first()).toBeVisible();
  expect((await ctx.request.get(`/admin/devis/${id}/pdf`)).status()).toBe(200);
  await ctx.close();
});

test("CSRF : une action envoyée depuis un autre site est rejetée", async ({ browser }) => {
  const { ctx, page } = await fresh(browser, { auth: true });
  const db = e2eDb();
  const msg = db.prepare("select id, handled from ContactMessage order by createdAt desc limit 1").get() as { id: string; handled: number };
  await page.goto("/admin/messages");
  let captured: { headers: Record<string, string>; body: Buffer | null } | undefined;
  await page.route("**/admin/messages", async (route) => {
    if (route.request().method() === "POST") captured = { headers: route.request().headers(), body: route.request().postDataBuffer() };
    await route.abort();
  });
  await page.getByRole("button", { name: /Marquer comme traité|Remettre à traiter/ }).first().click();
  await expect.poll(() => Boolean(captured)).toBe(true);
  await page.unroute("**/admin/messages");

  const forged = await ctx.request.post("/admin/messages", {
    headers: { ...captured!.headers, origin: "https://site-pirate.example" },
    data: captured!.body!,
  });
  expect(forged.status()).toBeGreaterThanOrEqual(400);
  const anon = await browser.newContext();
  const noSession = await anon.request.post("/admin/messages", { headers: { ...captured!.headers, cookie: "" }, data: captured!.body!, maxRedirects: 0 });
  expect(noSession.status()).toBe(307);
  expect((db.prepare("select handled from ContactMessage where id = ?").get(msg.id) as { handled: number }).handled).toBe(msg.handled);
  db.close();
  await anon.close();
  await ctx.close();
});

let stolenToken = "";

test("connexion en 2 étapes : cookie neuf et protégé, code 2FA non rejouable", async ({ browser }) => {
  const { ctx, page } = await fresh(browser);
  // Fixation de session : un cookie imposé avant la connexion ne doit jamais devenir la session
  await ctx.addCookies([{ name: SESSION, value: "A".repeat(43), domain: "localhost", path: "/", secure: true, httpOnly: true, sameSite: "Strict" }]);

  await submitPassword(page);
  await expect(page.getByLabel("Code de double authentification")).toBeVisible();
  const planted = (await ctx.cookies()).find((c) => c.name === SESSION);
  expect(planted?.value ?? "A".repeat(43)).toBe("A".repeat(43)); // pas de session avant le 2e facteur
  await submitCode(page, "123456");
  await expect(page.getByText("Code incorrect ou déjà utilisé.")).toBeVisible();

  const code = await freshTotp(creds());
  await submitCode(page, code);
  await page.waitForURL(`${E2E_URL}/admin`);
  const session = (await ctx.cookies()).find((c) => c.name === SESSION)!;
  expect(session.value).not.toBe("A".repeat(43));
  expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: "Strict", path: "/" });
  stolenToken = session.value;

  // Le même code, intercepté, ne permet pas une seconde connexion
  const other = await fresh(browser);
  await submitPassword(other.page);
  await submitCode(other.page, code);
  await expect(other.page.getByText("Code incorrect ou déjà utilisé.")).toBeVisible();
  await other.ctx.close();

  // Déconnexion : le jeton volé devient inutilisable
  await page.goto("/admin/securite");
  await page.getByRole("button", { name: /Se déconnecter/ }).click();
  await page.waitForURL(/connexion/);
  await ctx.close();

  const thief = await fresh(browser);
  await thief.ctx.addCookies([{ name: SESSION, value: stolenToken, domain: "localhost", path: "/", secure: true, httpOnly: true, sameSite: "Strict" }]);
  await thief.page.goto("/admin/messages");
  await expect(thief.page).toHaveURL(/\/admin\/connexion/);
  await thief.ctx.close();
});

test("code de secours : utilisable une seule fois", async ({ browser }) => {
  const code = nextRecovery();
  const a = await fresh(browser);
  await fullLogin(a.page, code);
  await expect(a.page).toHaveURL(`${E2E_URL}/admin`);
  await a.ctx.close();

  const b = await fresh(browser);
  await submitPassword(b.page);
  await submitCode(b.page, code);
  await expect(b.page.getByText("Code incorrect ou déjà utilisé.")).toBeVisible();
  await b.ctx.close();
});

test("redirections ouvertes après connexion : impossibles", async ({ browser }) => {
  for (const target of ["//evil.example", "https://evil.example", "/\\evil.example"]) {
    const { ctx, page } = await fresh(browser);
    await fullLogin(page, nextRecovery(), `?suite=${encodeURIComponent(target)}`);
    const url = new URL(page.url());
    expect(url.host, target).toBe(new URL(E2E_URL).host);
    expect(url.pathname).toBe("/admin");
    await ctx.close();
  }
});

test("changement de mot de passe : règles, autres sessions fermées, ancien refusé", async ({ browser }) => {
  const other = await fresh(browser, { auth: true }); // session ouverte ailleurs
  const { ctx, page } = await fresh(browser);
  await fullLogin(page, nextRecovery());
  await page.goto("/admin/securite");

  const change = async (current: string, next: string, code: string) => {
    await page.locator("#pw-current").fill(current);
    await page.locator("#pw-next").fill(next);
    await page.locator("#pw-confirm").fill(next);
    await page.locator("#pw-code").fill(code);
    await page.getByRole("button", { name: "Changer le mot de passe" }).click();
  };
  const code = nextRecovery();
  for (const sel of ["#pw-next", "#pw-confirm"]) await page.locator(sel).evaluate((e) => e.removeAttribute("minlength"));
  await change(E2E_PASSWORD, "azertyazerty", code);
  await expect(page.getByText(/Sous 16 caractères|mots trop évidents/)).toBeVisible();
  await change("mauvais-mot-de-passe-123", "Un-Nouveau-Mot-De-Passe-2026", code);
  await expect(page.getByText("Mot de passe actuel incorrect.")).toBeVisible();
  await change(E2E_PASSWORD, "Un-Nouveau-Mot-De-Passe-2026", code);
  await expect(page.getByText("Mot de passe modifié.")).toBeVisible();

  await other.page.goto("/admin/messages");
  await expect(other.page).toHaveURL(/\/admin\/connexion/);
  await other.ctx.close();

  const old = await fresh(browser);
  await submitPassword(old.page, E2E_PASSWORD);
  await expect(old.page.getByText("Mot de passe incorrect.")).toBeVisible();
  await old.ctx.close();

  await change("Un-Nouveau-Mot-De-Passe-2026", E2E_PASSWORD, nextRecovery());
  await expect(page.getByText("Mot de passe modifié.")).toBeVisible();
  await ctx.close();
});

test("force brute : IP bloquée à la 6e tentative, même avec le bon mot de passe", async ({ browser }) => {
  const { ctx, page } = await fresh(browser);
  let blockedAt = 0;
  for (let i = 1; i <= 7 && !blockedAt; i++) {
    await submitPassword(page, `essai-${i}`);
    await expect(page.getByText(/Mot de passe incorrect|Trop de tentatives/)).toBeVisible();
    if (await page.getByText("Trop de tentatives").isVisible()) blockedAt = i;
  }
  expect(blockedAt).toBe(6);
  await submitPassword(page, E2E_PASSWORD);
  await expect(page.getByText("Trop de tentatives")).toBeVisible();
  await ctx.close();

  const db = e2eDb();
  expect((db.prepare("select count(*) n from SecurityEvent where type = 'locked'").get() as { n: number }).n).toBeGreaterThanOrEqual(1);
  db.close();
});
