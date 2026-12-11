import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { E2E_URL, nextIp } from "./helpers";

/** Pages publiques : même liste que le plan du site (src/lib/seo.ts). */
const pages = ["/", "/services", "/tarifs", "/devis", "/realisations", "/a-propos", "/contact", "/mentions-legales", "/cgv", "/confidentialite"];

test.describe("pages publiques", () => {
  for (const path of pages) {
    test(`${path} : contenu, référencement, accessibilité, affichage`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => (m.type() === "error" || m.text().startsWith("CSP ")) && errors.push(m.text()));
      // Toute violation de la politique de sécurité (CSP) fait échouer le test, même interceptée par le code
      await page.addInitScript(() =>
        document.addEventListener("securitypolicyviolation", (e) => console.log(`CSP ${e.violatedDirective} ${e.blockedURI}`)),
      );

      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page).toHaveTitle(/Adam Bellanger/);
      expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(path === "/" ? E2E_URL : E2E_URL + path);
      expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
      expect(await page.locator('meta[property="og:image"]').getAttribute("content")).toContain("/opengraph-image");
      expect(await page.locator('meta[name="robots"]').count()).toBe(0);

      // Aucun débordement horizontal (téléphone comme ordinateur)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

      // Accessibilité WCAG 2.1 AA, en clair puis en sombre : aucune erreur grave
      // (animations coupées pour ne pas fausser le calcul des contrastes)
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ reducedMotion: "reduce", colorScheme });
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(serious.map((v) => `${colorScheme} · ${v.id} : ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
      }

      expect(errors).toEqual([]);
    });
  }

  test("lien d'évitement vers le contenu au premier Tab", async ({ page, isMobile }) => {
    test.skip(isMobile, "navigation clavier : ordinateur uniquement");
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Aller au contenu" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contenu$/);
  });

  test("mode sombre : bouton, choix mémorisé, aucun flash au chargement", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Passer en mode sombre" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    // Le thème est posé par le script de <head>, avant l'affichage : vérifié dès le HTML reçu
    await page.goto("/tarifs", { waitUntil: "commit" });
    await page.waitForSelector("body");
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
    await page.getByRole("button", { name: "Passer en mode clair" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("mode sombre : le bouton marche du premier coup, avant le chargement du JavaScript", async ({ page }) => {
    // Bug corrigé : tant que la page n'était pas « hydratée » par React, le bouton était vide
    // et le premier clic perdu. On bloque ici tout le JavaScript de Next.js pour le garantir.
    await page.route("**/_next/static/**", (route) => (route.request().resourceType() === "script" ? route.abort() : route.continue()));
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/tarifs");
    const toDark = page.getByRole("button", { name: "Passer en mode sombre" });
    await expect(toDark.locator("svg:visible")).toHaveCount(1);
    await toDark.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const toLight = page.getByRole("button", { name: "Passer en mode clair" });
    await expect(toLight.locator("svg:visible")).toHaveCount(1);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
    await toLight.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    // Un clic = un changement, pas de double bascule
    await toDark.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await toLight.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("page introuvable : code 404 et page utile", async ({ page }) => {
    const res = await page.goto("/cette-page-n-existe-pas");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("link", { name: /accueil/i }).first()).toBeVisible();
  });
});

test.describe("référencement", () => {
  test("robots.txt et sitemap.xml : pages publiques seulement", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    for (const p of ["/admin", "/devis/accepter", "/devis/merci"]) expect(robots).toContain(`Disallow: ${p}`);
    expect(robots).toContain(`Sitemap: ${E2E_URL}/sitemap.xml`);

    const sitemap = await (await request.get("/sitemap.xml")).text();
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    expect(urls.sort()).toEqual([...pages].sort());
  });

  test("données structurées valides sur l'accueil, sans avis ni note inventés", async ({ page }) => {
    await page.goto("/");
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(raw!);
    const types = data["@graph"].map((n: { "@type": string }) => n["@type"]);
    expect(types).toEqual(expect.arrayContaining(["ProfessionalService", "Person", "WebSite"]));
    expect(raw).not.toMatch(/aggregateRating|"review"/);
  });

  test("image de partage générée", async ({ request }) => {
    const res = await request.get("/opengraph-image");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("image/png");
  });
});

test.describe("formulaire de contact", () => {
  test("erreurs en français puis envoi réussi", async ({ browser, isMobile }) => {
    test.skip(isMobile, "un envoi suffit");
    const ctx = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": nextIp() } });
    const page = await ctx.newPage();
    await page.goto("/contact");
    await page.getByRole("button", { name: "Envoyer mon message" }).click();
    await expect(page.getByText(/Indiquez votre nom/)).toBeVisible();
    await page.getByLabel("Votre nom").fill("Paul Martin");
    await page.getByLabel("Votre e-mail").fill("paul@client.test");
    await page.getByLabel("Sujet").selectOption("question");
    await page.getByLabel("Votre message").fill("Bonjour, proposez-vous la maintenance d'un site existant ?");
    await page.getByRole("button", { name: "Envoyer mon message" }).click();
    await expect(page.getByRole("heading", { name: "Message bien reçu, merci !" })).toBeVisible();
    await ctx.close();
  });
});
