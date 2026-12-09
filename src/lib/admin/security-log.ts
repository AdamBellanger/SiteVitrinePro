import "server-only";
import { createElement } from "react";
import { db } from "@/lib/db";
import { notifyAddress, sendMail } from "@/lib/mail";
import { SecurityAlertEmail } from "@/emails/security-alert";
import { formatDateTime } from "./format";

/**
 * Journal de sécurité + détection des attaques par force brute + alertes e-mail.
 * Les compteurs sont lus dans la base : ils survivent à un redémarrage du serveur.
 */

export const securityEventTypes = {
  login_ok: { label: "Connexion réussie", tone: "success" },
  login_fail: { label: "Mot de passe incorrect", tone: "warning" },
  totp_fail: { label: "Code de double authentification incorrect", tone: "warning" },
  locked: { label: "Connexions bloquées (trop d'échecs)", tone: "warning" },
  attack: { label: "Vague d'échecs de connexion", tone: "warning" },
  logout: { label: "Déconnexion", tone: "neutral" },
  password_changed: { label: "Mot de passe modifié", tone: "primary" },
  totp_enabled: { label: "Double authentification activée", tone: "primary" },
  totp_reset: { label: "Double authentification réinitialisée", tone: "primary" },
  recovery_used: { label: "Code de secours utilisé", tone: "primary" },
  recovery_regenerated: { label: "Nouveaux codes de secours", tone: "primary" },
  sessions_revoked: { label: "Sessions fermées à distance", tone: "neutral" },
  account_created: { label: "Compte administrateur initialisé", tone: "primary" },
} as const;

export type SecurityEventType = keyof typeof securityEventTypes;

const FAILURES = ["login_fail", "totp_fail"] satisfies SecurityEventType[];

/** 5 échecs par adresse IP sur 15 minutes → cette IP est bloquée 15 minutes */
export const IP_LIMIT = { max: 5, windowMs: 15 * 60_000 };
/** Au-delà de 20 échecs en une heure, toutes IP confondues : alerte (attaque distribuée probable) */
const ATTACK_ALERT = { max: 20, windowMs: 60 * 60_000 };
/** Au-delà de 100 échecs en une heure : connexion fermée pour tout le monde jusqu'à ce que ça se calme */
const GLOBAL_LOCK = { max: 100, windowMs: 60 * 60_000 };

export type RequestInfo = { ip: string; userAgent: string };

export async function logEvent(type: SecurityEventType, req: RequestInfo, detail?: string) {
  await db.securityEvent.create({ data: { type, ip: req.ip, userAgent: req.userAgent || null, detail: detail ?? null } });
}

/** Échecs récents de cette IP (remis à zéro par une connexion réussie) */
async function ipFailures(ip: string, now: number) {
  const since = new Date(now - IP_LIMIT.windowMs);
  const lastOk = await db.securityEvent.findFirst({
    where: { ip, type: "login_ok", createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  return db.securityEvent.count({ where: { ip, type: { in: FAILURES }, createdAt: { gt: lastOk?.createdAt ?? since } } });
}

function globalFailures(windowMs: number, now: number) {
  return db.securityEvent.count({ where: { type: { in: FAILURES }, createdAt: { gte: new Date(now - windowMs) } } });
}

export async function loginBlocked(ip: string, now = Date.now()) {
  if ((await ipFailures(ip, now)) >= IP_LIMIT.max) return "ip" as const;
  if ((await globalFailures(GLOBAL_LOCK.windowMs, now)) >= GLOBAL_LOCK.max) return "global" as const;
  return null;
}

/** Enregistre un échec, et déclenche blocage + alerte au moment où un seuil est franchi */
export async function recordFailure(type: "login_fail" | "totp_fail", req: RequestInfo) {
  await logEvent(type, req);
  const now = Date.now();
  if ((await ipFailures(req.ip, now)) === IP_LIMIT.max) {
    await logEvent("locked", req, `${IP_LIMIT.max} échecs en 15 min`);
    await alert("locked", req);
  }
  if ((await globalFailures(ATTACK_ALERT.windowMs, now)) === ATTACK_ALERT.max) {
    await logEvent("attack", req, `${ATTACK_ALERT.max} échecs en 1 h, toutes adresses confondues`);
    await alert("attack", req);
  }
  // Ralentit les scripts d'attaque sans gêner un humain
  await new Promise((r) => setTimeout(r, 400 + Math.random() * 400));
}

/* ── Alertes e-mail ──────────────────────────────────────── */

const alerts: Partial<Record<SecurityEventType, { subject: string; intro: string }>> = {
  login_ok: { subject: "Nouvelle connexion à l'administration", intro: "Quelqu'un vient de se connecter à l'espace admin de votre site." },
  locked: {
    subject: "Connexions bloquées après plusieurs échecs",
    intro: "Une adresse IP a échoué 5 fois de suite à se connecter à l'espace admin. Elle est bloquée pendant 15 minutes.",
  },
  attack: {
    subject: "Vague de tentatives de connexion",
    intro: "Plus de 20 tentatives de connexion ont échoué en une heure, depuis plusieurs adresses. Il s'agit probablement d'un robot. Votre mot de passe et la double authentification le bloquent, mais restez attentif.",
  },
  password_changed: { subject: "Mot de passe administrateur modifié", intro: "Le mot de passe de l'espace admin vient d'être changé. Les autres sessions ont été fermées." },
  totp_enabled: { subject: "Double authentification activée", intro: "La double authentification vient d'être activée sur l'espace admin." },
  totp_reset: { subject: "Double authentification réinitialisée", intro: "La double authentification a été désactivée pour être configurée sur un nouvel appareil." },
  recovery_used: { subject: "Code de secours utilisé", intro: "Un code de secours vient d'être utilisé pour se connecter. Il n'est plus valable." },
  recovery_regenerated: { subject: "Nouveaux codes de secours", intro: "De nouveaux codes de secours ont été générés. Les anciens ne fonctionnent plus." },
  account_created: { subject: "Espace admin initialisé", intro: "Première connexion à l'espace admin : le compte a été créé à partir du mot de passe du fichier .env." },
};

export async function alert(type: SecurityEventType, req: RequestInfo) {
  const a = alerts[type];
  if (!a) return;
  try {
    await sendMail({
      to: notifyAddress,
      subject: `[Sécurité] ${a.subject}`,
      react: createElement(SecurityAlertEmail, {
        title: a.subject,
        intro: a.intro,
        when: formatDateTime(new Date()),
        ip: req.ip,
        device: describeUserAgent(req.userAgent),
        unexpected: "Ce n'est pas vous ? Changez immédiatement votre mot de passe et fermez les autres sessions.",
      }),
    });
  } catch (error) {
    console.error("[sécurité] alerte e-mail non envoyée", error);
  }
}

/** « Chrome · Windows » à partir du User-Agent */
export function describeUserAgent(ua: string | null | undefined) {
  if (!ua) return "Inconnu";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Navigateur inconnu";
  const os = /Windows/.test(ua) ? "Windows" : /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "système inconnu";
  return `${browser} · ${os}`;
}
