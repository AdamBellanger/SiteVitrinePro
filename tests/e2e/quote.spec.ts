import { expect, test } from "@playwright/test";
import { e2eDb, nextIp, outboxFiles, submitQuote } from "./helpers";

test.describe("parcours devis", () => {
  test("site vitrine : estimation, envoi, devis enregistré et e-mail avec PDF", async ({ browser }) => {
    const since = Date.now();
    const ctx = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": nextIp() } });
    const page = await ctx.newPage();
    const number = await submitQuote(page, { name: "Claire Petit", email: "claire@client.test", message: "Boulangerie à Elbeuf." });

    const db = e2eDb();
    const q = db.prepare("select * from Quote where number = ?").get(number) as Record<string, unknown>;
    db.close();
    expect(q).toMatchObject({ status: "nouveau", email: "claire@client.test", projectType: "vitrine", deadline: "soon" });
    expect(q.total as number).toBeGreaterThan(q.subtotal as number); // majoration « dans le mois »
    expect(q.min as number).toBeLessThanOrEqual(q.total as number);

    // Accusé de réception au client (data/outbox car SMTP désactivé) + PDF joint
    await expect.poll(() => outboxFiles(since).some((m) => m.html.includes(number))).toBe(true);
    await ctx.close();
  });

  test("champs obligatoires et messages d'aide avant l'envoi", async ({ page }) => {
    await page.goto("/devis");
    const main = page.locator("#contenu");
    await main.getByRole("button", { name: "Continuer", exact: true }).last().click();
    await expect(page.getByText("Choisissez un type de projet pour continuer.")).toBeVisible();
  });

});
