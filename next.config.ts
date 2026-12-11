import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Politique de sécurité du contenu. Tout vient du site lui-même (polices et images auto-hébergées,
 * aucun script tiers). 'unsafe-inline' reste nécessaire aux scripts que Next.js insère dans la page
 * (données React) tant que le rendu statique est utilisé ; le risque est couvert par l'échappement
 * systématique de React (aucun HTML brut injecté).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  // Image Docker : serveur autonome (.next/standalone) sans node_modules complet. Activé seulement
  // par le Dockerfile, pour que `npm start` reste utilisable en local.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // Fichiers lus à l'exécution (fs) que le traçage automatique ne voit pas
  outputFileTracingIncludes: {
    "/opengraph-image": ["./src/assets/og-photo.jpg", "./public/fonts/pdf/*.woff"],
    "/admin/devis/*": ["./public/fonts/pdf/*.woff"],
  },
  // Mémoïsation automatique des composants : moins de re-rendus (configurateur, menus)
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [
      // Tout le site, sauf le PDF du devis : la CSP peut bloquer la visionneuse PDF intégrée de Chrome
      { source: "/((?!admin/devis/[^/]+/pdf).*)", headers: securityHeaders },
      { source: "/admin/devis/:id/pdf", headers: securityHeaders.filter((h) => h.key !== "Content-Security-Policy") },
    ];
  },
  turbopack: {
    // Racine explicite : évite que Next remonte jusqu'à un package-lock.json parent
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
