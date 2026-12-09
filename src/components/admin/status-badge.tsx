import { Badge } from "@/components/ui/card";
import { quoteStatusLabel, quoteStatusTone } from "@/lib/quote/status";

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <Badge tone={quoteStatusTone(status)} className={className}>
      {quoteStatusLabel(status)}
    </Badge>
  );
}
