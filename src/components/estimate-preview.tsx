import { Check } from "lucide-react";
import { computeEstimate } from "@/lib/pricing/engine";
import { formatEuro } from "@/lib/utils";

/**
 * Aperçu du configurateur pour le hero : un vrai calcul du moteur de prix
 * (aucun chiffre inventé), présenté comme un exemple.
 */
const example = computeEstimate({
  projectType: "vitrine",
  features: ["booking", "local-seo"],
  content: { logo: "have", texts: "partial", photos: "have" },
  deadline: "standard",
});

export function EstimatePreview() {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      <div
        aria-hidden="true"
        className="absolute -inset-4 -z-10 rounded-xl bg-[radial-gradient(60%_60%_at_70%_30%,var(--primary-soft),transparent_70%)]"
      />
      <div className="rounded-xl border border-line bg-surface p-5 shadow-lg sm:p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink">Votre estimation</p>
          <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-muted">Étape 4 sur 5</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div className="h-full w-4/5 rounded-full bg-primary" />
        </div>

        <ul className="mt-5 space-y-2.5 text-sm">
          {example.lines.map((line) => (
            <li key={line.label} className="flex items-start justify-between gap-4">
              <span className="flex items-start gap-2 text-ink-muted">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                {line.label}
              </span>
              <span className="tabular shrink-0 text-ink-subtle">{formatEuro(line.amount)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 rounded-lg bg-primary-soft p-4">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">Fourchette estimée</p>
          <p className="tabular mt-1 font-display text-3xl text-ink">
            {formatEuro(example.min)} <span className="text-ink-subtle">–</span> {formatEuro(example.max)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Estimation indicative, devis ferme sous 48 h</p>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-sm text-ink-muted">
        Exemple réel : site vitrine + prise de rendez-vous + visibilité locale.
      </figcaption>
    </figure>
  );
}
