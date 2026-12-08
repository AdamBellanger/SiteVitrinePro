import { AppWindow, Monitor, Network, RefreshCw, ShieldCheck, ShoppingBag, type LucideIcon } from "lucide-react";
import type { ServiceIcon as ServiceIconName } from "@/content/services";

const icons: Record<ServiceIconName, LucideIcon> = {
  monitor: Monitor,
  app: AppWindow,
  shop: ShoppingBag,
  refresh: RefreshCw,
  shield: ShieldCheck,
  network: Network,
};

export function ServiceIcon({ name, className }: { name: ServiceIconName; className?: string }) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" className={className} />;
}
