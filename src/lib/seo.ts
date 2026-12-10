import type { Metadata } from "next";
import { site, socialLinks } from "@/content/site";
import { services } from "@/content/services";

/** Image de partage générée par src/app/opengraph-image.tsx */
export const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name}, ${site.role.toLowerCase()}. ${site.tagline}.`,
};

export const homeTitle = `Création de site web sur mesure | ${site.name}, développeur freelance`;
export const homeDescription =
  "Sites vitrines, boutiques en ligne et applications sur mesure pour les TPE, artisans, commerçants et associations, partout en France. Développeur basé à Rouen. Estimation immédiate, devis gratuit sous 48 h.";

/**
 * Métadonnées d'une page publique : titre, description, URL canonique et aperçu de partage
 * (Open Graph / X). L'image de partage vient de src/app/opengraph-image.tsx.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  /** true : titre utilisé tel quel, sans « | Adam Bellanger » (page d'accueil) */
  absoluteTitle?: boolean;
}): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} | ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: site.locale, siteName: site.name, url: path, title: shareTitle, description, images: [ogImage] },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [ogImage] },
  };
}

/** Pages publiques indexables, dans l'ordre du plan de site. */
export const publicRoutes = [
  { path: "/", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/tarifs", priority: 0.9 },
  { path: "/devis", priority: 0.9 },
  { path: "/realisations", priority: 0.8 },
  { path: "/a-propos", priority: 0.7 },
  { path: "/contact", priority: 0.7 },
  { path: "/mentions-legales", priority: 0.2 },
  { path: "/cgv", priority: 0.2 },
  { path: "/confidentialite", priority: 0.2 },
] as const;

/** Pages à ne jamais indexer (liens personnels, confirmations, espace privé). */
export const privatePaths = ["/admin", "/devis/accepter", "/devis/merci"] as const;

const abs = (path: string) => new URL(path, site.url).toString();
const personId = abs("/#adam");
const businessId = abs("/#entreprise");

/**
 * Données structurées (schema.org) : l'entreprise individuelle, son fondateur et ses prestations.
 * Uniquement des faits du site : pas d'avis, pas de note, pas d'adresse tant qu'elle n'est pas renseignée.
 */
export function businessJsonLd() {
  const person = {
    "@type": "Person",
    "@id": personId,
    name: site.legal.owner,
    jobTitle: site.role,
    image: abs("/images/adam.webp"),
    url: abs("/a-propos"),
    sameAs: socialLinks.map((l) => l.href),
  };
  const business = {
    "@type": "ProfessionalService",
    "@id": businessId,
    name: site.name,
    description: site.tagline,
    url: abs("/"),
    image: abs("/images/adam.webp"),
    email: site.contact.email,
    ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
    founder: { "@id": personId },
    areaServed: { "@type": "Country", name: "France" },
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressRegion: site.location.region,
      postalCode: site.location.postalCode,
      addressCountry: site.location.country,
    },
    sameAs: socialLinks.map((l) => l.href),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Prestations",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.summary, url: abs("/services") },
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          priceCurrency: "EUR",
          price: s.fromPrice,
          ...(s.billing === "monthly" ? { unitCode: "MON", unitText: "mois" } : {}),
          description: "Prix de départ",
        },
      })),
    },
  };
  const website = {
    "@type": "WebSite",
    "@id": abs("/#site"),
    name: site.name,
    url: abs("/"),
    inLanguage: "fr-FR",
    publisher: { "@id": businessId },
  };
  return { "@context": "https://schema.org", "@graph": [business, person, website] };
}

/** Sérialise sans risque d'injection HTML (« < » échappé, cf. guide JSON-LD de Next.js). */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
