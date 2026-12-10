import { defineConfig, devices } from "@playwright/test";
import { E2E_ENV, E2E_URL } from "./tests/e2e/env";

/**
 * Tests de bout en bout (npm run test:e2e) : parcours devis, pages publiques et accessibilité,
 * espace admin (échanges clients) puis test d'intrusion de l'admin.
 *
 * Le site est compilé et lancé sur le port 3100 avec une base dédiée (data/e2e.db, recréée à
 * chaque lancement), un compte admin de test et SMTP désactivé : aucun e-mail réel n'est envoyé
 * (ils sont écrits dans data/outbox/), la vraie base et le vrai compte admin ne sont jamais touchés.
 */
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: E2E_URL, trace: "retain-on-failure", locale: "fr-FR", timezoneId: "Europe/Paris" },
  webServer: {
    command: "node tests/e2e/prepare-db.mjs && npm run build && npx next start -p 3100",
    url: E2E_URL,
    timeout: 400_000,
    reuseExistingServer: false,
    env: E2E_ENV,
  },
  projects: [
    { name: "public", testMatch: /(public|quote)\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", testMatch: /public\.spec\.ts/, use: { ...devices["Pixel 7"] } },
    { name: "admin-setup", testMatch: /admin\.setup\.ts/, use: { ...devices["Desktop Chrome"] } },
    {
      name: "admin",
      testMatch: /client-emails\.spec\.ts/,
      dependencies: ["admin-setup"],
      use: { ...devices["Desktop Chrome"], storageState: "tests/e2e/.auth/admin.json" },
    },
    // En dernier : change le mot de passe, ferme les sessions et déclenche les blocages anti-force brute
    { name: "security", testMatch: /security\.spec\.ts/, dependencies: ["admin"], use: { ...devices["Desktop Chrome"] } },
  ],
});
