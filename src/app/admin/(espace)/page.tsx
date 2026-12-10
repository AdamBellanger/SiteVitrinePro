import { ChevronRight, Inbox } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/admin/skeletons";
import { StatusBadge } from "@/components/admin/status-badge";
import { Badge } from "@/components/ui/card";
import { getProjectType, type ProjectTypeId } from "@/config/pricing.config";
import { getAcceptedTotals, getQuoteCounts, listQuotes } from "@/lib/admin/data";
import { formatShortDate } from "@/lib/admin/format";
import { isQuoteStatus, quoteStatuses } from "@/lib/quote/status";
import { cn, formatEuro } from "@/lib/utils";

export const metadata: Metadata = { title: "Devis" };

export default function QuotesPage({ searchParams }: PageProps<"/admin">) {
  return (
    <>
      <h1 className="text-h2">Demandes de devis</h1>
      <Suspense fallback={<ListSkeleton />}>
        <QuotesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function QuotesContent({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const { statut } = await searchParams;
  const filter = typeof statut === "string" && isQuoteStatus(statut) ? statut : undefined;
  const [counts, quotes, accepted] = await Promise.all([getQuoteCounts(), listQuotes(filter), getAcceptedTotals()]);

  const tabs = [{ id: undefined, label: "Tous", count: counts.total }, ...quoteStatuses.map((s) => ({ id: s.id, label: s.label, count: counts[s.id] }))];

  return (
    <>
      <dl className="mt-8 grid gap-3 sm:grid-cols-3">
        <Stat label="À traiter" value={String(counts.nouveau)} hint={counts.nouveau ? "Réponse promise sous 48 h ouvrées" : "Tout est à jour"} highlight={counts.nouveau > 0} />
        <Stat label="Devis envoyés, en attente" value={String(counts.envoye)} />
        <Stat
          label="Signés"
          value={formatEuro(accepted.oneOff)}
          hint={accepted.monthly ? `+ ${formatEuro(accepted.monthly)} / mois de maintenance` : `${counts.accepte} devis accepté${counts.accepte > 1 ? "s" : ""}`}
        />
      </dl>

      <nav aria-label="Filtrer par statut" className="mt-8 -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-1 rounded-full border border-line bg-surface p-1">
          {tabs.map((t) => {
            const active = t.id === filter;
            return (
              <li key={t.label}>
                <Link
                  href={t.id ? `/admin?statut=${t.id}` : "/admin"}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-tap items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors",
                    active ? "bg-ink text-paper" : "text-ink-muted hover:text-ink",
                  )}
                >
                  {t.label}
                  <span className={cn("tabular rounded-full px-1.5 text-xs", active ? "bg-paper/20" : "bg-surface-2")}>{t.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {quotes.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-line-strong/50 px-6 py-16 text-center">
          <Inbox aria-hidden="true" className="size-10 text-ink-subtle" strokeWidth={1.5} />
          <p className="mt-4 font-semibold text-ink">{filter ? "Aucun devis avec ce statut." : "Aucune demande pour l'instant."}</p>
          <p className="mt-1 text-sm text-ink-muted">Les demandes envoyées depuis le configurateur apparaîtront ici.</p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {quotes.map((q) => {
            const monthly = q.billing === "monthly";
            return (
              <li key={q.id}>
                <Link
                  href={`/admin/devis/${q.id}`}
                  className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-surface-2 md:grid-cols-[9rem_1fr_12rem_8rem_7rem_1.25rem]"
                >
                  <span className="tabular text-sm font-semibold text-ink">
                    {q.number}
                    <span className="block text-xs font-normal text-ink-muted">{formatShortDate(q.createdAt)}</span>
                  </span>
                  <span className="order-first col-span-2 min-w-0 md:order-none md:col-span-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold text-ink">{q.name}</span>
                      {q._count.emails > 0 && (
                        <Badge tone="accent" className="shrink-0">
                          {q._count.emails} réponse{q._count.emails > 1 ? "s" : ""}
                        </Badge>
                      )}
                    </span>
                    <span className="block truncate text-sm text-ink-muted">{q.company ?? q.email}</span>
                  </span>
                  <span className="hidden min-w-0 text-sm text-ink-muted md:block">
                    <span className="block truncate">{getProjectType(q.projectType as ProjectTypeId).label}</span>
                    {q.progress != null && (
                      <span className="mt-1 flex items-center gap-2" title={`Avancement : ${q.progress} %`}>
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary-soft">
                          <span className="block h-full rounded-full bg-primary" style={{ width: `${q.progress}%` }} />
                        </span>
                        <span className="tabular text-xs">{q.progress} %</span>
                      </span>
                    )}
                  </span>
                  <span className="tabular text-right text-sm font-semibold text-ink md:text-left">
                    {formatEuro(q.total)}
                    {monthly && <span className="font-normal text-ink-muted"> / mois</span>}
                  </span>
                  <StatusBadge status={q.status} className="justify-self-start md:justify-self-auto" />
                  <ChevronRight aria-hidden="true" className="hidden size-5 text-ink-subtle transition-transform group-hover:translate-x-0.5 md:block" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Stat({ label, value, hint, highlight }: { label: string; value: string; hint?: string; highlight?: boolean }) {
  return (
    <div className={cn("rounded-xl border p-5", highlight ? "border-accent/40 bg-accent-soft" : "border-line bg-surface")}>
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="tabular mt-1 font-display text-3xl text-ink">{value}</dd>
      {hint && <dd className="mt-1 text-sm text-ink-muted">{hint}</dd>}
    </div>
  );
}
