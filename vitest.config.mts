import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Tests unitaires (npm test) : moteur de prix, validation, sécurité admin, relève des e-mails.
 * Base SQLite dédiée (data/test.db), recréée à chaque lancement : la vraie base n'est jamais touchée.
 */
export default defineConfig({
  resolve: {
    alias: [
      { find: /^server-only$/, replacement: path.resolve("tests/unit/stub-server-only.ts") },
      { find: /^@\//, replacement: `${path.resolve("src")}/` },
    ],
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    globalSetup: ["tests/unit/global-setup.ts"],
    fileParallelism: false,
    env: {
      DATABASE_URL: "file:./data/test.db",
      ADMIN_SESSION_SECRET: "test-secret-0123456789-abcdefghijklmnop",
      SMTP_USER: "adam@exemple.test",
      NEXT_PUBLIC_SITE_URL: "https://exemple.test",
    },
  },
});
