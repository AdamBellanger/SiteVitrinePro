import { ArrowLeft, Download, Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteQuote } from "@/app/admin/actions";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { NotesForm } from "@/components/admin/notes-form";
import { DetailSkeleton } from "@/components/admin/skeletons";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusSwitcher } from "@/components/admin/status-switcher";
import { buttonStyles } from "@/components/ui/button";
import { getQuoteForAdmin } from "@/lib/admin/data";
import { formatDateTime, formatShortDate, isPast } from "@/lib/admin/format";
import { firstName } from "@/lib/quote/view";
import { formatEuro } from "@/lib/utils";

export const metadata: Metadata = { title: "Détail du devis" };

export default function QuotePage({ params }: PageProps<"/admin/devis/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <QuoteDetail params={params} />
    </Suspense>
  );
}

const card = "rounded-xl border border-line bg-surface p-5 sm:p-6";

async function QuoteDetail({ params }: Pick<PageProps<"/admin/devis/[id]">, "params">) {
  const { id } = await params;
  const data = await getQuoteForAdmin(id);
  if (!data) notFound();
  const q = data.view;
  const per = q.billing === "monthly" ? " / mois" : "";
  const expired = isPast(q.validUntil);
  const mailto = `mailto:${q.client.email}?subject=${encodeURIComponent(`Votre devis ${q.number} : ${q.projectLabel}`)}&body=${encodeURIComponent(`Bonjour ${firstName(q.client.name)},\n\n`)}`;

  return (
    <>
      <Link href="/admin" className="inline-flex min-h-tap items-center gap-2 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Tous les devis
      </Link>

      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="tabular text-h2">{q.number}</h1>
            <StatusBadge status={q.status} />
          </div>
          <p className="mt-1 text-ink-muted">
            {q.projectLabel} · reçu le {formatDateTime(q.createdAt)} ·{" "}
            <span className={expired ? "font-semibold text-danger" : undefined}>
              {expired ? "expiré depuis le" : "valable jusqu'au"} {formatShortDate(q.validUntil)}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/admin/devis/${data.id}/pdf`} target="_blank" className={buttonStyles({ variant: "secondary" })}>
            <Download aria-hidden="true" />
            PDF du devis
            <span className="sr-only">(nouvel onglet)</span>
          </a>
          <a href={mailto} className={buttonStyles()}>
            <Mail aria-hidden="true" />
            Répondre
          </a>
        </div>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section aria-labelledby="detail-title" className={card}>
            <h2 id="detail-title" className="text-h3">
              Détail chiffré
            </h2>
            <table className="mt-4 w-full text-[0.95rem]">
              <caption className="sr-only">Lignes du devis</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Désignation</th>
                  <th scope="col">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {q.lines.map((l, i) => (
                  <tr key={i}>
                    <td className={l.kind === "base" ? "py-2.5 pr-4 font-semibold text-ink" : "py-2.5 pr-4 text-ink-muted"}>{l.label}</td>
                    <td className="tabular py-2.5 text-right whitespace-nowrap text-ink">
                      {l.kind === "base" ? "" : "+ "}
                      {formatEuro(l.amount)}
                      {per}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-lg bg-primary-soft p-4">
              <div>
                <p className="text-xs font-semibold tracking-wide text-primary uppercase">Total{per ? " mensuel" : ""}</p>
                <p className="tabular font-display text-3xl text-ink">
                  {formatEuro(q.total)}
                  {per}
                </p>
              </div>
              <div className="text-right text-sm text-ink-muted">
                <p>
                  Fourchette annoncée : {formatEuro(q.min)} – {formatEuro(q.max)}
                  {per}
                </p>
                {q.deposit > 0 && <p>Acompte 30 % : {formatEuro(q.deposit)}</p>}
              </div>
            </div>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-ink-muted">Démarrage souhaité</dt>
                <dd className="font-semibold text-ink">{q.deadlineLabel}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Budget indiqué</dt>
                <dd className="font-semibold text-ink">{q.budgetLabel ?? "Non précisé"}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="message-title" className={card}>
            <h2 id="message-title" className="text-h3">
              Message du client
            </h2>
            {q.message ? (
              <p className="mt-3 whitespace-pre-wrap text-ink">{q.message}</p>
            ) : (
              <p className="mt-3 text-ink-muted">Pas de message.</p>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="client-title" className={card}>
            <h2 id="client-title" className="text-h3">
              Client
            </h2>
            <p className="mt-3 font-semibold text-ink">{q.client.name}</p>
            {q.client.company && <p className="text-ink-muted">{q.client.company}</p>}
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <a href={`mailto:${q.client.email}`} className="inline-flex min-h-tap items-center gap-2 break-all text-primary underline underline-offset-4">
                  <Mail aria-hidden="true" className="size-4 shrink-0" />
                  {q.client.email}
                </a>
              </li>
              {q.client.phone && (
                <li>
                  <a href={`tel:${q.client.phone.replace(/\s/g, "")}`} className="inline-flex min-h-tap items-center gap-2 text-primary underline underline-offset-4">
                    <Phone aria-hidden="true" className="size-4 shrink-0" />
                    {q.client.phone}
                  </a>
                </li>
              )}
            </ul>
          </section>

          <section className={card}>
            <StatusSwitcher id={data.id} status={q.status} />
          </section>

          <section className={card}>
            <NotesForm id={data.id} notes={data.notes} />
          </section>

          <section aria-labelledby="danger-title" className="rounded-xl border border-line p-5 sm:p-6">
            <h2 id="danger-title" className="font-sans text-sm font-semibold text-ink">
              Supprimer cette demande
            </h2>
            <p className="mt-1 mb-3 text-sm text-ink-muted">
              Pour une demande de test, un doublon, ou si la personne demande l&apos;effacement de ses données (RGPD).
            </p>
            <ConfirmDelete
              action={deleteQuote}
              id={data.id}
              label="Supprimer le devis"
              warning={`Supprimer définitivement ${q.number} et les coordonnées de ${q.client.name} ? Cette action est irréversible.`}
            />
          </section>
        </div>
      </div>
    </>
  );
}
