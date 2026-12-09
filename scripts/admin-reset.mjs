// Réinitialisation de secours de l'espace admin, à lancer SUR LE SERVEUR (accès SSH requis) :
//   npm run admin:reset
// Supprime le compte (mot de passe + double authentification) et ferme toutes les sessions.
// La prochaine connexion se fera avec ADMIN_PASSWORD du fichier .env, puis la 2FA sera à reconfigurer.
import "dotenv/config";
import Database from "better-sqlite3";

const url = process.env.DATABASE_URL ?? "file:./data/site.db";
const db = new Database(url.replace(/^file:/, ""));
const sessions = db.prepare("DELETE FROM AdminSession").run().changes;
const accounts = db.prepare("DELETE FROM AdminAccount").run().changes;
db.prepare("INSERT INTO SecurityEvent (id, createdAt, type, ip, detail) VALUES (?, ?, 'totp_reset', 'serveur', ?)").run(
  `reset${Date.now()}`,
  new Date().toISOString(),
  "Réinitialisation depuis le serveur (npm run admin:reset)",
);
db.close();
console.log(`Compte admin réinitialisé (${accounts} compte, ${sessions} session(s) fermée(s)).`);
console.log("Connectez-vous avec ADMIN_PASSWORD (.env), puis reconfigurez la double authentification.");
