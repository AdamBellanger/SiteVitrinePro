import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, TOKEN_PATTERN } from "@/lib/admin/cookies";

/**
 * Premier filtre de l'espace admin : sans cookie de session bien formé, retour à la connexion.
 * Ce n'est PAS la protection principale : la session est vérifiée en base dans chaque page,
 * action et route (requireAdmin, src/lib/admin/auth.ts).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasToken = request.cookies.getAll(SESSION_COOKIE).some((c) => TOKEN_PATTERN.test(c.value));
  const isLogin = pathname === "/admin/connexion";

  let response: NextResponse;
  if (!isLogin && !hasToken) {
    const url = new URL("/admin/connexion", request.url);
    if (pathname !== "/admin") url.searchParams.set("suite", pathname + search);
    response = NextResponse.redirect(url);
  } else {
    response = NextResponse.next();
  }

  // Jamais indexé, jamais mis en cache, jamais affiché dans un cadre
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
