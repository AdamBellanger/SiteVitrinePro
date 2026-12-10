import { expect, test, type Page } from "@playwright/test";
import { e2eDb, nextIp, outboxFiles, submitQuote } from "./helpers";

/**
 * Échanges avec les clients depuis l'admin : envoi du devis, acceptation en ligne par le client,
 * points d'avancement, réponse à un message de contact. SMTP désactivé : les e-mails sont lus
 * dans data/outbox/.
 */
test.describe.configure({ mode: "serial" });

const CLIENT = { name: "Marie Dupont", email: "marie@client.test" };
let quoteNumber = "";
let quoteId = "";
let acceptLink = "";

const composerSend = (page: Page, to: string) => page.getByRole("button", { name: `Envoyer à ${to}` }).click();
const sentToOutbox = (page: Page) => expect(page.getByText("E-mail enregistré dans data/outbox")).toBeVisible();

test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: undefined, extraHTTPHeaders: { "x-forwarded-for": nextIp() } });
  quoteNumber = await submitQuote(await ctx.newPage(), CLIENT);
  await ctx.close();
  const db = e2eDb();
  quoteId = (db.prepare("select id from Quote where number = ?").get(quoteNumber) as { id: string }).id;
  db.close();
});

test("envoyer le devis avec le bouton d'acceptation et le PDF", async ({ page }) => {
  const since = Date.now();
  await page.goto(`/admin/devis/${quoteId}`);
  await expect(page.getByRole("heading", { name: "Échanges" })).toBeVisible();

  await page.getByRole("button", { name: "Envoyer le devis", exact: true }).click();
  await expect(page.getByLabel("Objet")).toHaveValue(new RegExp(quoteNumber));
  await expect(page.getByLabel("Joindre le devis en PDF")).toBeChecked();
  await composerSend(page, CLIENT.email);
  await sentToOutbox(page);

  const mail = outboxFiles(since).find((m) => m.html.includes(quoteNumber));
  acceptLink = mail?.html.match(/href="(http[^"]+\/devis\/accepter\/[^"]+)"/)?.[1] ?? "";
  expect(acceptLink).toMatch(/\/devis\/accepter\/[a-z0-9]+\.[\w-]+$/i);

  const db = e2eDb();
  const q = db.prepare("select status, sentAt from Quote where id = ?").get(quoteId) as { status: string; sentAt: string | null };
  db.close();
  expect(q.status).toBe("envoye");
  expect(q.sentAt).toBeTruthy();

  await page.reload();
  await expect(page.locator("main").getByText("Devis envoyé", { exact: true }).first()).toBeVisible();
});

test("lien d'acceptation falsifié ou sans signature : refusé", async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: undefined });
  const page = await ctx.newPage();
  await page.goto(acceptLink.slice(0, -3) + "abc");
  await expect(page.getByRole("heading", { name: "Lien non valide" })).toBeVisible();
  await page.goto(`/devis/accepter/${quoteId}`);
  await expect(page.getByRole("heading", { name: "Lien non valide" })).toBeVisible();
  await ctx.close();
});

test("le client accepte le devis en ligne", async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: undefined, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.23" } });
  const page = await ctx.newPage();
  await page.goto(acceptLink);
  await expect(page.getByRole("heading", { name: "Accepter le devis" })).toBeVisible();
  expect(await page.locator('meta[name="robots"]').getAttribute("content")).toMatch(/noindex/);

  // Les CGV doivent être acceptées et le nom saisi (art. 1127-1 du Code civil)
  await page.getByRole("button", { name: "J'accepte le devis" }).click();
  await expect(page.locator("input[name=cgv]:invalid")).toHaveCount(1);
  await page.getByLabel(/J'ai lu le devis/).check();
  await page.getByLabel("Votre nom et prénom").fill(CLIENT.name);
  await page.getByRole("button", { name: "J'accepte le devis" }).click();
  await expect(page.getByText("Devis accepté, merci !")).toBeVisible();

  const db = e2eDb();
  await expect
    .poll(() => (db.prepare("select count(*) n from EmailMessage where quoteId = ? and kind = 'accepted'").get(quoteId) as { n: number }).n)
    .toBe(1);
  const q = db.prepare("select status, acceptedName, acceptedIp from Quote where id = ?").get(quoteId);
  db.close();
  expect(q).toEqual({ status: "accepte", acceptedName: CLIENT.name, acceptedIp: "198.51.100.23" });

  await page.goto(acceptLink);
  await expect(page.getByRole("heading", { name: "Devis déjà accepté" })).toBeVisible();
  await ctx.close();
});

test("PDF du devis accepté", async ({ page }) => {
  const res = await page.request.get(`/admin/devis/${quoteId}/pdf`);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("application/pdf");
});

test("point d'avancement : enregistré et affiché", async ({ page }) => {
  const since = Date.now();
  await page.goto(`/admin/devis/${quoteId}`);
  await expect(page.getByRole("button", { name: "Envoyer le devis", exact: true })).toHaveCount(0); // déjà accepté
  await page.getByRole("button", { name: "Point d'avancement" }).click();
  await page.getByLabel("Avancement du projet").fill("60");
  await page.getByLabel("Message").fill("Bonjour Marie,\n\nLa maquette est validée, l'intégration avance bien.\n\nBonne journée,");
  await composerSend(page, CLIENT.email);
  await sentToOutbox(page);

  const db = e2eDb();
  expect((db.prepare("select progress from Quote where id = ?").get(quoteId) as { progress: number }).progress).toBe(60);
  db.close();
  expect(outboxFiles(since)[0].html.replace(/<!-- -->/g, "")).toMatch(/60\s?%/);

  await page.goto("/admin");
  await expect(page.locator("main").getByText("60 %").first()).toBeVisible();
});

test("validation côté serveur et échappement du HTML", async ({ page }) => {
  const since = Date.now();
  let dialogs = 0;
  page.on("dialog", (d) => {
    dialogs++;
    void d.dismiss();
  });
  await page.goto(`/admin/devis/${quoteId}`);
  const body = page.getByLabel("Message");
  await body.fill("court");
  await body.evaluate((e) => e.removeAttribute("required"));
  await body.evaluate((e) => e.removeAttribute("minlength"));
  await composerSend(page, CLIENT.email);
  await expect(page.getByText("Message trop court.")).toBeVisible();

  await body.fill("Bonjour <script>alert(1)</script><img src=x onerror=alert(2)>, test d'échappement.");
  await composerSend(page, CLIENT.email);
  await sentToOutbox(page);
  await page.reload();
  await page.waitForTimeout(500);
  expect(dialogs).toBe(0);
  const html = outboxFiles(since)[0].html;
  expect(html).not.toContain("<script>alert(1)");
  expect(html).toContain("&lt;script&gt;");
});

test("répondre à un message de contact depuis l'admin", async ({ page, browser }) => {
  const ctx = await browser.newContext({ storageState: undefined, extraHTTPHeaders: { "x-forwarded-for": nextIp() } });
  const pub = await ctx.newPage();
  await pub.goto("/contact");
  await pub.getByLabel("Votre nom").fill("Lucie Bernard");
  await pub.getByLabel("Votre e-mail").fill("lucie@client.test");
  await pub.getByLabel("Sujet").selectOption("projet");
  await pub.getByLabel("Votre message").fill("Bonjour, je voudrais un site pour mon cabinet d'ostéopathie.");
  await pub.getByRole("button", { name: "Envoyer mon message" }).click();
  await expect(pub.getByRole("heading", { name: "Message bien reçu, merci !" })).toBeVisible();
  await ctx.close();

  const db0 = e2eDb();
  const contactId = (db0.prepare("select id from ContactMessage where email = 'lucie@client.test'").get() as { id: string }).id;
  db0.close();
  await page.goto("/admin/messages");
  await expect(page.locator(`a[href="/admin/messages/${contactId}"]`)).toBeVisible();
  await page.goto(`/admin/messages/${contactId}`);
  await page.getByRole("button", { name: "Proposer un devis" }).click();
  await composerSend(page, "lucie@client.test");
  await sentToOutbox(page);

  const db = e2eDb();
  expect((db.prepare("select handled from ContactMessage where email = 'lucie@client.test'").get() as { handled: number }).handled).toBe(1);
  db.close();
  await page.reload();
  await expect(page.locator("main").getByText("Formulaire de contact").first()).toBeVisible();
});

test("admin et page d'acceptation lisibles sur téléphone", async ({ browser }, testInfo) => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, storageState: testInfo.project.use.storageState as string });
  const page = await ctx.newPage();
  for (const url of [`/admin/devis/${quoteId}`, "/admin", acceptLink]) {
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), url).toBeLessThanOrEqual(0);
  }
  await ctx.close();
});
