// Base de test neuve avant chaque lancement (appelé par playwright.config.ts).
import { execSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

for (const suffix of ["", "-journal", "-wal", "-shm"]) rmSync(`data/e2e.db${suffix}`, { force: true });
rmSync("tests/e2e/.auth", { recursive: true, force: true });
mkdirSync("tests/e2e/.auth", { recursive: true });
execSync("npx prisma migrate deploy", { stdio: "inherit", env: { ...process.env, DATABASE_URL: "file:./data/e2e.db" } });
