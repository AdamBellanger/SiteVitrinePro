"use client";

import { Check, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/content/site";
import { loadSummary, type QuoteSummary } from "@/lib/quote/draft";
import { formatEuro } from "@/lib/utils";
import { formatRange } from "./estimate-panel";

const subscribeNoop = () => () => {};

const nextSteps = [
  {
    title: "J'étudie votre demande",
    text: "Je lis attentivement vos réponses et votre message, et je prépare les questions utiles s'il en faut.",
  },
  {
    title: `Je vous recontacte ${site.promises.responseTimeLong}`,
    text: "Par e-mail, ou par téléphone si vous avez laissé un numéro. Un échange de 15 minutes suffit souvent.",
  },
  {
    title: "Vous recevez votre devis ferme",
    text: "Un prix définitif, détaillé ligne par ligne. Vous prenez le temps de décider : aucun engagement.",
  },
];

export function QuoteConfirmation() {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!mounted) return <div aria-hidden="true" className="h-96 animate-pulse rounded-xl bg-surface-2 motion-reduce:animate-none" />;
  return <Confirmation />;
}

function Confirmation() {
  const [summary] = useState<QuoteSummary | null>(loadSummary);

  return (
    <div className="mx-auto max-w-3xl">
      <CircleCheck aria-hidden="true" className="size-12 text-success" strokeWidth={1.5} />
      <h1 className="mt-6 text-h1 text-ink">
        C&apos;est envoyé{summary?.firstName ? `, ${summary.firstName}` : ""} !
      </h1>
      <p className="mt-5 text-lead text-ink-muted">
        Votre demande de devis est bien arrivée.
        {summary?.email && (
          <>
            {" "}
            {summary.reference ? (
              <>
                Votre devis estimatif <strong className="tabular font-semibold text-ink">n° {summary.reference}</strong> part en
                PDF à <strong className="font-semibold text-ink">{summary.email}</strong>.
              </>
            ) : (
              <>
                Un e-mail de confirmation part à <strong className="font-semibold text-ink">{summary.email}</strong>.
              </>
            )}
          </>
        )}{" "}
        Je vous réponds personnellement {site.promises.responseTimeLong}.
      </p>

      {summary && summary.lines.length > 0 && (
        <section aria-labelledby="recap-title" className="mt-10 rounded-xl border border-line bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="recap-title" className="text-h3">
              Récapitulatif
            </h2>
            {summary.reference && <p className="tabular text-sm text-ink-muted">Réf. {summary.reference}</p>}
          </div>
          <ul className="mt-5 space-y-2.5">
            {summary.lines.map((line) => (
              <li key={line.label} className="flex items-start justify-between gap-4 text-[0.95rem]">
                <span className="flex items-start gap-2 text-ink">
                  <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                  {line.label}
                </span>
                <span className="tabular shrink-0 text-ink-muted">{formatEuro(line.amount)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-3 rounded-lg bg-primary-soft p-5">
            <div>
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">Fourchette estimée</p>
              <p className="tabular mt-1 font-display text-3xl text-ink">{formatRange(summary)}</p>
            </div>
            <p className="text-sm text-ink-muted">Estimation indicative · devis ferme à venir</p>
          </div>
        </section>
      )}

      <section aria-labelledby="next-title" className="mt-14">
        <h2 id="next-title" className="text-h2">
          Ce qui se passe ensuite
        </h2>
        <ol className="mt-8 space-y-8">
          {nextSteps.map((step, i) => (
            <li key={step.title} className="flex gap-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface font-display text-lg text-primary">
                {i + 1}
              </span>
              <div>
                <h3 className="font-sans text-base font-semibold text-ink">{step.title}</h3>
                <p className="mt-1 text-ink-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-14 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:gap-6">
        <ButtonLink href="/" size="lg">
          Retour à l&apos;accueil
        </ButtonLink>
        <Link href="/realisations" className="inline-flex min-h-tap items-center justify-center font-semibold text-ink underline decoration-line-strong underline-offset-[6px] hover:decoration-ink">
          Voir mes réalisations
        </Link>
      </div>
      <p className="mt-6 text-sm text-ink-muted">
        Une précision à ajouter ? Écrivez-moi à{" "}
        <a href={`mailto:${site.contact.email}`} className="font-semibold text-primary underline underline-offset-4">
          {site.contact.email}
        </a>
        .
      </p>
    </div>
  );
}
