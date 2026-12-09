/**
 * Noms et options des cookies de l'espace admin. Module sans dépendance serveur :
 * importé à la fois par le proxy et par le code serveur.
 */

const isProd = process.env.NODE_ENV === "production";

/**
 * En production, préfixe `__Host-` : le navigateur n'accepte ces cookies que s'ils viennent du site
 * lui-même en HTTPS, sans domaine ni sous-chemin. Impossible pour un tiers (sous-domaine, réseau)
 * d'en imposer un ou d'en masquer un (« cookie tossing »).
 */
export const SESSION_COOKIE = isProd ? "__Host-admin_session" : "admin_session";
/** Étape intermédiaire « mot de passe validé, code 2FA attendu » */
export const PENDING_COOKIE = isProd ? "__Host-admin_2fa" : "admin_2fa";

/** Durée absolue d'une session : 8 h ; fermée aussi après 1 h sans activité */
export const SESSION_DURATION_S = 8 * 60 * 60;
export const SESSION_IDLE_S = 60 * 60;
export const PENDING_DURATION_S = 5 * 60;

const base = {
  httpOnly: true,
  secure: isProd,
  sameSite: "strict" as const,
  path: "/",
};

export const sessionCookieOptions = { ...base, maxAge: SESSION_DURATION_S };
export const pendingCookieOptions = { ...base, maxAge: PENDING_DURATION_S };

/** Forme attendue d'un jeton (32 octets en base64url) : filtre grossier côté proxy */
export const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
