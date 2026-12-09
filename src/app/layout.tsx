import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { site } from "@/content/site";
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
    default: `Création de site web sur mesure | ${site.name}, développeur freelance`,
    template: `%s | ${site.name}`,
  },
  description:
    "Sites vitrines, boutiques en ligne et applications sur mesure pour les TPE, artisans, commerçants et associations, partout en France. Développeur basé à Rouen. Estimation immédiate, devis gratuit sous 48 h.",
  applicationName: site.name,
  authors: [{ name: site.name }],
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#f8f6f1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${figtree.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
