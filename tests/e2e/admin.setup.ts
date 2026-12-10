import { expect, test as setup } from "@playwright/test";
import { AUTH_STATE, e2eDb, saveCredentials, submitPassword, totp } from "./helpers";

/**
 * Première connexion au compte de test : la double authentification est imposée avant tout accès.
 * La session est ensuite réutilisée par les tests de l'admin.
 */
setup("première connexion : 2FA obligatoire puis session", async ({ page }) => {
  await submitPassword(page);
  await page.waitForURL("**/admin/securite");

  // Rien n'est accessible tant que la 2FA n'est pas active
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/securite$/);

  await page.getByRole("button", { name: "Configurer maintenant" }).click();
  await page.getByText("Impossible de scanner ? Saisir la clé").click();
  const secret = (await page.locator("code:visible").textContent())!.replace(/\s/g, "");
  expect(secret).toMatch(/^[A-Z2-7]{32,}$/);

  const db = e2eDb();
  const account = db.prepare("select passwordHash, totpPendingSecret from AdminAccount").get() as { passwordHash: string; totpPendingSecret: string };
  db.close();
  expect(account.passwordHash).toMatch(/^scrypt\$/); // jamais en clair
  expect(account.totpPendingSecret).toMatch(/^v1\./); // secret chiffré (AES-GCM)
  expect(account.totpPendingSecret).not.toContain(secret);

  await page.getByLabel("Code à 6 chiffres").fill("000000");
  await page.getByRole("button", { name: "Activer la double authentification" }).click();
  await expect(page.getByText(/Code incorrect/)).toBeVisible();

  const counter = Math.floor(Date.now() / 30_000);
  await page.getByLabel("Code à 6 chiffres").fill(totp(secret, counter));
  await page.getByRole("button", { name: "Activer la double authentification" }).click();
  await expect(page.getByRole("heading", { name: "Vos codes de secours" })).toBeVisible();
  const recovery = (await page.locator("#codes-title ~ ul li").allTextContents()).map((s) => s.trim());
  expect(recovery).toHaveLength(10);
  await page.getByLabel("J'ai rangé ces codes en lieu sûr").check();
  await page.getByRole("button", { name: "Terminer" }).click();
  await expect(page.getByText(/Active depuis/)).toBeVisible();

  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Demandes de devis" })).toBeVisible();

  saveCredentials({ secret, recovery, lastCounter: counter });
  await page.context().storageState({ path: AUTH_STATE });
});
