// Sauvegarde de la base SQLite, sans arrêter le site (copie cohérente, même pendant une écriture).
//   En local          : npm run db:backup
//   Sur le serveur    : docker compose run --rm migrate npm run db:backup
// Les copies vont dans data/backups/ ; seules les 14 plus récentes sont gardées.
import "dotenv/config";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const KEEP = 14;
const url = process.env.DATABASE_URL ?? "file:./data/site.db";
const dbPath = url.replace(/^file:/, "");
const dir = path.join(path.dirname(dbPath), "backups");
mkdirSync(dir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const target = path.join(dir, `site-${stamp}.db`);

const db = new Database(dbPath, { readonly: true, fileMustExist: true });
await db.backup(target);
db.close();
console.log(`Sauvegarde créée : ${target}`);

const old = readdirSync(dir)
  .filter((f) => /^site-.*\.db$/.test(f))
  .sort()
  .slice(0, -KEEP);
for (const f of old) rmSync(path.join(dir, f));
if (old.length) console.log(`${old.length} ancienne(s) sauvegarde(s) supprimée(s).`);
