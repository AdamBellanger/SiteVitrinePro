import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export const LOGIN_PATH = "/admin/connexion";

/**
 * Vrai si la requête porte une session admin valide (mémorisé pendant un rendu).
 * `connection()` : la vérification (expiration comparée à l'heure courante) se fait
 * toujours à la requête, jamais dans un préchargement.
 */
export const isAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await connection();
  return verifySessionToken(token);
});

/**
 * Garde-fou de la couche d'accès aux données : à appeler dans chaque page, action serveur
 * et route de l'espace admin. Le proxy n'est qu'un premier filtre.
 */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect(LOGIN_PATH);
}
