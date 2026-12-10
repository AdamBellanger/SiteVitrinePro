/** Environnement du serveur de test (port 3100), indépendant de .env. */
export const E2E_URL = "http://localhost:3100";
export const E2E_PASSWORD = "Mot-de-passe-de-test-E2E-2026";

export const E2E_ENV: Record<string, string> = {
  DATABASE_URL: "file:./data/e2e.db",
  NEXT_PUBLIC_SITE_URL: E2E_URL,
  ADMIN_PASSWORD: E2E_PASSWORD,
  ADMIN_SESSION_SECRET: "e2e-secret-uniquement-pour-les-tests-0123456789",
  // Vides = SMTP désactivé : les e-mails vont dans data/outbox/, rien ne part réellement
  SMTP_USER: "",
  SMTP_PASS: "",
  IMAP_ENABLED: "false",
};
