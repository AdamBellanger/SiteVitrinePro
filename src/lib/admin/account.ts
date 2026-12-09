import "server-only";
import { db } from "@/lib/db";
import { decrypt, encrypt, hashPassword, safeEqual, secretConfigured, verifyPassword } from "./crypto";
import { generateRecoveryCodes, generateTotpSecret, hashRecoveryCode, normalizeRecoveryCode, verifyTotp } from "./totp";

/**
 * Compte administrateur unique.
 * - Première connexion : le mot de passe est comparé à ADMIN_PASSWORD (.env), puis enregistré
 *   haché en base. Ensuite ADMIN_PASSWORD n'est plus lu : le mot de passe se change dans /admin/securite.
 * - Mot de passe perdu ou téléphone perdu sans codes de secours : `npm run admin:reset` sur le serveur.
 */

const ACCOUNT_ID = 1;

export function getAccount() {
  return db.adminAccount.findUnique({ where: { id: ACCOUNT_ID } });
}

export type AdminAccount = NonNullable<Awaited<ReturnType<typeof getAccount>>>;

/** L'espace admin est utilisable : clé secrète présente, et compte existant ou mot de passe initial défini */
export async function adminAvailable() {
  if (!secretConfigured()) return false;
  return Boolean(process.env.ADMIN_PASSWORD) || (await getAccount()) !== null;
}

/** Vérifie le mot de passe de connexion. Crée le compte à la toute première connexion. */
export async function checkLoginPassword(password: string) {
  if (!secretConfigured() || password.length > 256) return { account: null, created: false };
  const account = await getAccount();
  if (account) {
    return { account: (await verifyPassword(password, account.passwordHash)) ? account : null, created: false };
  }
  const initial = process.env.ADMIN_PASSWORD;
  if (!initial || !safeEqual(password, initial)) {
    await hashPassword(password); // même durée de réponse que dans le cas normal
    return { account: null, created: false };
  }
  const created = await db.adminAccount.create({ data: { id: ACCOUNT_ID, passwordHash: await hashPassword(password) } });
  return { account: created, created: true };
}

/* ── Politique de mot de passe (recommandations ANSSI / CNIL : la longueur avant tout) ── */

const COMMON = ["motdepasse", "password", "azerty", "qwerty", "123456", "admin", "bellanger", "adam", "soleil", "bonjour"];

export function passwordProblem(password: string, current?: string) {
  if (password.length < 12) return "12 caractères minimum.";
  if (password.length > 128) return "128 caractères maximum.";
  if (/^(.)\1+$/.test(password)) return "Évitez un seul caractère répété.";
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  if (password.length < 16 && classes < 3) {
    return "Sous 16 caractères, mélangez au moins 3 types : minuscules, majuscules, chiffres, symboles. Une phrase de passe longue fonctionne aussi.";
  }
  const lower = password.toLowerCase();
  if (COMMON.some((w) => lower.includes(w)) && password.length < 20) return "Évitez les mots trop évidents (admin, azerty, votre nom…).";
  if (current && password === current) return "Le nouveau mot de passe doit être différent de l'actuel.";
  return null;
}

export async function setPassword(password: string) {
  await db.adminAccount.update({
    where: { id: ACCOUNT_ID },
    data: { passwordHash: await hashPassword(password), passwordChangedAt: new Date() },
  });
}

/* ── Double authentification ─────────────────────────────── */

export function totpEnabled(account: AdminAccount) {
  return Boolean(account.totpEnabledAt && account.totpSecret);
}

export async function startTotpSetup() {
  const secret = generateTotpSecret();
  await db.adminAccount.update({ where: { id: ACCOUNT_ID }, data: { totpPendingSecret: encrypt(secret) } });
  return secret;
}

export function pendingTotpSecret(account: AdminAccount) {
  return account.totpPendingSecret ? decrypt(account.totpPendingSecret) : null;
}

/** Confirme la configuration avec un premier code, active la 2FA et renvoie les codes de secours (affichés une fois). */
export async function confirmTotpSetup(account: AdminAccount, code: string) {
  const secret = pendingTotpSecret(account);
  if (!secret) return null;
  const counter = verifyTotp(secret, code, null);
  if (counter === null) return null;
  const { codes, hashes } = generateRecoveryCodes();
  await db.adminAccount.update({
    where: { id: ACCOUNT_ID },
    data: {
      totpSecret: encrypt(secret),
      totpEnabledAt: new Date(),
      totpPendingSecret: null,
      totpLastCounter: counter,
      recoveryCodes: hashes,
    },
  });
  return codes;
}

/**
 * Vérifie le second facteur : code de l'application (usage unique) ou code de secours (supprimé après usage).
 * La mise à jour est conditionnelle : deux requêtes simultanées avec le même code ne passent pas toutes les deux.
 */
export async function verifySecondFactor(account: AdminAccount, input: string): Promise<"totp" | "recovery" | null> {
  if (!account.totpSecret || input.length > 64) return null;
  const code = input.trim();

  if (/^\d{3}\s?\d{3}$/.test(code)) {
    const counter = verifyTotp(decrypt(account.totpSecret), code, account.totpLastCounter);
    if (counter === null) return null;
    const { count } = await db.adminAccount.updateMany({
      where: { id: ACCOUNT_ID, OR: [{ totpLastCounter: null }, { totpLastCounter: { lt: counter } }] },
      data: { totpLastCounter: counter },
    });
    return count === 1 ? "totp" : null;
  }

  if (normalizeRecoveryCode(code).length !== 10) return null;
  const hashes = (Array.isArray(account.recoveryCodes) ? account.recoveryCodes : []) as string[];
  const hash = hashRecoveryCode(code);
  if (!hashes.some((h) => safeEqual(h, hash))) return null;
  const remaining = hashes.filter((h) => h !== hash);
  const { count } = await db.adminAccount.updateMany({
    where: { id: ACCOUNT_ID, updatedAt: account.updatedAt },
    data: { recoveryCodes: remaining },
  });
  return count === 1 ? "recovery" : null;
}

export function recoveryCodesLeft(account: AdminAccount) {
  return Array.isArray(account.recoveryCodes) ? account.recoveryCodes.length : 0;
}

export async function regenerateRecoveryCodes() {
  const { codes, hashes } = generateRecoveryCodes();
  await db.adminAccount.update({ where: { id: ACCOUNT_ID }, data: { recoveryCodes: hashes } });
  return codes;
}

/** Désactive la 2FA pour la reconfigurer sur un autre appareil (redevient obligatoire aussitôt). */
export async function resetTotp() {
  await db.adminAccount.update({
    where: { id: ACCOUNT_ID },
    data: { totpSecret: null, totpEnabledAt: null, totpPendingSecret: null, totpLastCounter: null, recoveryCodes: [] },
  });
}

