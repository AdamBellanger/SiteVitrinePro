import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/admin/session";

/**
 * Premier filtre de l'espace admin (vérification « optimiste » du cookie, sans base de données).
 * Ce n'est PAS la seule protection : chaque page, action et route admin revérifie la session
 * via requireAdmin() (src/lib/admin/auth.ts).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const loggedIn = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const isLogin = pathname === "/admin/connexion";

  let response: NextResponse;
  if (!loggedIn && !isLogin) {
    const url = new URL("/admin/connexion", request.url);
    url.searchParams.set("suite", pathname + search);
    response = NextResponse.redirect(url);
  } else if (loggedIn && isLogin && request.method === "GET") {
    response = NextResponse.redirect(new URL("/admin", request.url));
  } else {
    response = NextResponse.next();
  }

  // Jamais indexé, jamais mis en cache par un intermédiaire
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
