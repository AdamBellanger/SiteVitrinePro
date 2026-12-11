import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { site } from "@/content/site";
import { homeDescription, homeTitle } from "@/lib/seo";
import "./globals.css";

/** Titres : serif chaleureuse à axe optique, évoque l'artisanat et le soin du détail. */
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

/** Texte & interface : sans-serif claire et amicale, chiffres très lisibles pour les prix. */
const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: homeTitle,
    template: `%s | ${site.name}`,
  },
  description: homeDescription,
  applicationName: site.name,
  authors: [{ name: site.name }],
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
  },
  formatDetection: { telephone: false, email: false, address: false },
};

/** Choix enregistré par le bouton clair/sombre, sinon réglage du système (suivi en direct). */
const themeScript = `(function(){var d=document.documentElement;try{var m=matchMedia("(prefers-color-scheme: dark)"),s=function(){var t=localStorage.getItem("theme");d.dataset.theme=t==="dark"||t==="light"?t:m.matches?"dark":"light"};s();m.addEventListener("change",s)}catch(e){}document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("[data-theme-toggle]");if(!b)return;var t=d.dataset.theme==="dark"?"light":"dark";d.classList.add("theme-switching");d.dataset.theme=t;try{localStorage.setItem("theme",t)}catch(e){}requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.remove("theme-switching")})})})})()`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f6f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1214" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      data-theme="light"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${figtree.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Thème appliqué avant l'affichage (choix enregistré, sinon réglage du système) : pas de flash */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
