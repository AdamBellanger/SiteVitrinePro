import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { publicRoutes } from "@/lib/seo";

/** Plan du site : uniquement les pages publiques (ni /admin, ni les liens d'acceptation de devis). */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map(({ path, priority }) => ({ url: new URL(path, site.url).toString(), priority }));
}
