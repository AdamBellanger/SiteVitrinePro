import { Check, ShieldCheck } from "lucide-react";
import { pricingConfig } from "@/config/pricing.config";
import type { Estimate } from "@/lib/pricing/engine";
import { cn, formatEuro } from "@/lib/utils";

export function formatRange(estimate: Pick<Estimate, "min" | "max" | "billing">) {
  const suffix = estimate.billing === "monthly" ? " / mois" : "";
  return `${formatEuro(estimate.min)} – ${formatEuro(estimate.max)}${suffix}`;
}

/** Encart d'estimation en direct (colonne de droite sur ordinateur). */
export function EstimatePanel({ estimate }: { estimate: Estimate | null }) {
  const deposit = Math.round(pricingConfig.depositRate * 100);

  return (
    <section aria-labelledby="estimate-title" className="rounded-xl border border-line bg-surface p-6 shadow-md">
      <h2 id="estimate-title" className="font-sans text-sm font-semibold text-ink">
        Votre estimation
      </h2>

      {estimate ? (
        <>
          <ul className="mt-4 space-y-2.5 text-sm">
            {estimate.lines.map((line) => (
              <li key={line.label} className="flex items-start justify-between gap-4">
                <span className="flex items-start gap-2 text-ink-muted">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                  {line.label}
                </span>
                <span className="tabular shrink-0 text-ink-subtle">
                  {line.kind === "base" ? "" : "+ "}
                  {formatEuro(line.amount)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-lg bg-primary-soft p-4">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">Fourchette estimée</p>
            {/* aria-live : les lecteurs d'écran annoncent la nouvelle fourchette à chaque choix */}
            <p aria-live="polite" aria-atomic="true" className="tabular mt-1 font-display text-[1.75rem] leading-tight text-ink">
              {formatRange(estimate)}
            </p>
          </div>
        </>
      ) : (
        <div className="mt-4">
          <div aria-hidden="true" className="space-y-2.5">
            {[70, 55, 62].map((w) => (
              <div key={w} className="h-3 rounded-full bg-surface-2" style={{ width: `${w}%` }} />
            ))}
          </div>
          <p className="mt-5 rounded-lg bg-surface-2 p-4 text-sm text-ink-muted">
            Choisissez un type de projet pour voir une première fourchette de prix.
          </p>
        </div>
      )}

      <p className="mt-4 text-sm font-medium text-ink">Estimation indicative, devis ferme sous 48 h.</p>
      <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-ink-muted">
        {["Gratuit et sans engagement", `Acompte de ${deposit} % seulement à la signature`, "Prix final validé avec vous avant tout démarrage"].map(
          (item, i) => (
            <li key={item} className="flex items-start gap-2">
              <ShieldCheck aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", i === 0 ? "text-success" : "text-ink-subtle")} />
              {item}
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
