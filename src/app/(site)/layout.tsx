import { SiteChrome } from "@/components/layout/site-chrome";

/** Pages publiques du site (l'espace /admin a son propre habillage). */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteChrome>{children}</SiteChrome>;
}
