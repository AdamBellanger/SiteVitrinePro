import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AcceptForm } from "@/components/quote/accept-form";
import { Container } from "@/components/ui/layout";
import { site } from "@/content/site";
import { isPast } from "@/lib/admin/format";
import { db } from "@/lib/db";
import { parseAcceptToken } from "@/lib/quote/acceptance";
import { formatDateFr, toQuoteView } from "@/lib/quote/view";
import { formatEuro } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Accepter le devis",
  robots: { index: false, follow: false },
};

export default function AcceptPage({ params }: PageProps<"/devis/accepter/[token]">) {
  return (
    <Container className="py-section">
      <div className="mx-auto max-w-2xl">
        <Suspense fallback={<div aria-hidden="true" className="h-96 animate-pulse rounded-xl bg-surface-2 motion-reduce:animate-none" />}>
          <AcceptContent params={params} />
        </Suspense>
      </div>
    </Container>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-8">
      <h1 className="text-h2">{title}</h1>
      <p className="mt-3 text-ink-muted">{children}</p>
      <p className="mt-6">
        <a href={`mailto:${site.contact.email}`} className="font-semibold text-primary underline underline-offset-4">
          {site.contact.email}
        </a>
      </p>
    </div>
  );
}

async function AcceptContent({ params }: Pick<PageProps<"/devis/accepter/[token]">, "params">) {
  const { token } = await params;
  await connection(); // lien personnel : toujours rendu à la requête (date de validité comparée à maintenant)
  const id = parseAcceptToken(decodeURIComponent(token));
  const quote = id ? await db.quote.findUnique({ where: { id } }) : null;
  if (!quote) return <Notice title="Lien non valide">Ce lien d&apos;acceptation n&apos;est pas valide. Vérifiez qu&apos;il est complet, ou écrivez-moi.</Notice>;

  const q = toQuoteView(quote);
  if (q.accepted) {
    return (
      <Notice title="Devis déjà accepté">
        Le devis {q.number} a été accepté le {formatDateFr(q.accepted.at)}. Merci pour votre confiance ! Pour toute question :
      </Notice>
    );
  }
  if (quote.status === "refuse") return <Notice title="Devis clôturé">Ce devis n&apos;est plus d&apos;actualité. Pour en établir un nouveau :</Notice>;
  if (isPast(q.validUntil)) {
    return <Notice title="Devis expiré">Ce devis était valable jusqu&apos;au {formatDateFr(q.validUntil)}. Je peux vous le mettre à jour rapidement :</Notice>;
  }

  const per = q.billing === "monthly" ? " / mois" : "";
  return (
    <>
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">Devis {q.number}</p>
      <h1 className="mt-2 text-h1">Accepter le devis</h1>
      <p className="mt-3 text-lg text-ink-muted">
        {q.projectLabel} pour {q.client.company ?? q.client.name}. Valable jusqu&apos;au {formatDateFr(q.validUntil)}.
      </p>

      <section aria-labelledby="recap-title" className="mt-8 rounded-xl border border-line bg-surface p-6">
        <h2 id="recap-title" className="text-h3">
          Récapitulatif
        </h2>
        <table className="mt-4 w-full text-[0.95rem]">
          <caption className="sr-only">Détail du devis</caption>
          <tbody className="divide-y divide-line">
            {q.lines.map((l, i) => (
              <tr key={i}>
                <th scope="row" className={l.kind === "base" ? "py-2.5 pr-4 text-left font-semibold text-ink" : "py-2.5 pr-4 text-left font-normal text-ink-muted"}>
                  {l.label}
                </th>
                <td className="tabular py-2.5 text-right whitespace-nowrap text-ink">
                  {formatEuro(l.amount)}
                  {per}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-lg bg-primary-soft p-4">
          <p className="text-sm font-semibold text-primary uppercase">Total{per ? " mensuel" : ""}</p>
          <p className="tabular font-display text-3xl text-ink">
            {formatEuro(q.total)}
            {per}
          </p>
        </div>
        <p className="mt-3 text-sm text-ink-muted">
          {site.legal.vatMention}.{q.deposit > 0 && ` Acompte de ${formatEuro(q.deposit)} à la commande, solde à la livraison.`}
        </p>
      </section>

      <section aria-labelledby="accept-title" className="mt-6 rounded-xl border border-line bg-surface p-6">
        <h2 id="accept-title" className="text-h3">
          Votre accord
        </h2>
        <div className="mt-4">
          <AcceptForm token={decodeURIComponent(token)} defaultName={q.client.name} />
        </div>
      </section>
    </>
  );
}
