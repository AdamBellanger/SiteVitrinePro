import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

/** Base de test neuve, migrée avec les mêmes migrations que la production. */
export default function setup() {
  for (const suffix of ["", "-journal", "-wal", "-shm"]) rmSync(`data/test.db${suffix}`, { force: true });
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: "file:./data/test.db" },
    stdio: "ignore",
  });
}
