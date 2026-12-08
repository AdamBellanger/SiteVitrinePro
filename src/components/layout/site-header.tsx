import { services } from "@/content/services";
import { formatEuro } from "@/lib/utils";
import { HeaderShell, type MegaItem } from "./header-shell";

/**
 * En-tête : les données (services, prix) sont préparées côté serveur,
 * seule l'interactivité (menu déroulant, menu mobile, ombre au scroll) part dans le navigateur.
 */
export function SiteHeader() {
  const megaItems: MegaItem[] = services.map((s) => ({
    id: s.id,
    icon: s.icon,
    title: s.title,
    summary: s.summary,
    price: `dès ${formatEuro(s.fromPrice)}${s.billing === "monthly" ? "/mois" : ""}`,
  }));

  return <HeaderShell megaItems={megaItems} />;
}
