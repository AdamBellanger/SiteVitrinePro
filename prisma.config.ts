import "dotenv/config";
import { defineConfig, env } from "prisma/config";

/**
 * Configuration Prisma 7. L'adresse de la base vient de DATABASE_URL (voir .env.example).
 * SQLite par défaut ; pour passer à PostgreSQL, voir README (« Changer de base de données »).
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
