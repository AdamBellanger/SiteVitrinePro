import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { privatePaths } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...privatePaths] },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
