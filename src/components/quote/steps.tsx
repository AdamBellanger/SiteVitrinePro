"use client";

import { CircleAlert, Lightbulb } from "lucide-react";
import type { ReactNode } from "react";
import { ServiceIcon } from "@/components/service-icon";
import { pricingConfig as p, type ProjectTypeId } from "@/config/pricing.config";
import { services } from "@/content/services";
import { featuresFor, includedFeaturesFor, type ContentKey, type Estimate } from "@/lib/pricing/engine";
import type { QuoteDraft } from "@/lib/quote/draft";
import { formatEuro } from "@/lib/utils";
import { ChoiceCard } from "./choice-card";

type StepProps = {
  draft: QuoteDraft;
  update: (patch: Partial<QuoteDraft>) => void;
  errors: Record<string, string>;
};

const iconOf = Object.fromEntries(services.map((s) => [s.id, s.icon])) as Record<ProjectTypeId, (typeof services)[number]["icon"]>;

export function GroupError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-3 flex items-start gap-1.5 text-sm font-medium text-danger">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

/* ── Étape 1 : type de projet ── */
export function StepProject({ draft, update, errors }: StepProps) {
  const error = errors.projectType;
  return (
    <fieldset aria-describedby={error ? "err-projectType" : undefined}>
      <legend className="sr-only">Type de projet</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {p.projectTypes.map((t) => (
          <ChoiceCard
            key={t.id}
            type="radio"
            size="lg"
            id={`type-${t.id}`}
            name="projectType"
            value={t.id}
            checked={draft.projectType === t.id}
            onChange={() => update({ projectType: t.id })}
            title={t.label}
            description={t.description}
            meta={`À partir de ${formatEuro(t.base)}${t.billing === "monthly" ? " / mois" : ""}`}
            icon={<ServiceIcon name={iconOf[t.id]} />}
            invalid={!!error}
          />
        ))}
      </div>
      <GroupError id="err-projectType" message={error} />
    </fieldset>
  );
}

/* ── Étape 2 : fonctionnalités ── */
export function StepFeatures({ draft, update }: StepProps) {
  if (!draft.projectType) return null;
  const type = draft.projectType;
  const options = featuresFor(type);
  const included = includedFeaturesFor(type);
  const monthly = p.projectTypes.find((t) => t.id === type)?.billing === "monthly";

  const toggle = (id: string, on: boolean) =>
    update({ features: on ? [...draft.features, id] : draft.features.filter((f) => f !== id) });

  return (
    <fieldset>
      <legend className="sr-only">Fonctionnalités souhaitées</legend>
      <div className="grid gap-3">
        {included.map((f) => (
          <ChoiceCard
            key={f.id}
            type="checkbox"
            id={`feat-${f.id}`}
            name="features-included"
            value={f.id}
            checked
            disabled
            onChange={() => {}}
            title={f.label}
            meta="Inclus"
            help={f.help}
          />
        ))}
        {options.map((f) => (
          <ChoiceCard
            key={f.id}
            type="checkbox"
            id={`feat-${f.id}`}
            name="features"
            value={f.id}
            checked={draft.features.includes(f.id)}
            onChange={(on) => toggle(f.id, on)}
            title={f.label}
            meta={`+ ${formatEuro(f.price)}${monthly ? " / mois" : ""}`}
            help={f.help}
          />
        ))}
      </div>
      <p className="mt-5 text-sm text-ink-muted">
        Rien ne vous parle ? Continuez simplement : la formule de base couvre déjà l&apos;essentiel. Vous pourrez toujours
        en discuter avec moi.
      </p>
    </fieldset>
  );
}

/* ── Étape 3 : contenu & design ── */
const contentQuestions: { key: ContentKey; legend: string }[] = [
  { key: "logo", legend: "Avez-vous un logo ?" },
  { key: "texts", legend: "Et les textes du site ?" },
  { key: "photos", legend: "Et les photos ?" },
];

export function StepContent({ draft, update, errors }: StepProps) {
  return (
    <div className="space-y-10">
      {contentQuestions.map(({ key, legend }) => {
        const error = errors[`content.${key}`];
        return (
          <fieldset key={key} aria-describedby={error ? `err-content-${key}` : undefined}>
            <legend className="font-display text-xl text-ink">{legend}</legend>
            <div className="mt-4 grid gap-3">
              {p.content[key].map((c) => (
                <ChoiceCard
                  key={c.id}
                  type="radio"
                  id={`content-${key}-${c.id}`}
                  name={`content-${key}`}
                  value={c.id}
                  checked={draft.content[key] === c.id}
                  onChange={() => update({ content: { ...draft.content, [key]: c.id } })}
                  title={c.label}
                  description={c.help}
                  meta={c.price > 0 ? `+ ${formatEuro(c.price)}` : "Sans supplément"}
                  invalid={!!error}
                />
              ))}
            </div>
            <GroupError id={`err-content-${key}`} message={error} />
          </fieldset>
        );
      })}
    </div>
  );
}

/* ── Étape 4 : délai & budget ── */
const budgetCeiling: Record<string, number> = { lt500: 500, "500-1k": 1000, "1k-2.5k": 2500 };

export function StepPlanning({ draft, update, errors, estimate }: StepProps & { estimate: Estimate | null }) {
  const monthly = estimate?.billing === "monthly";
  const ceiling = draft.budget ? budgetCeiling[draft.budget] : undefined;
  const budgetTight = !monthly && estimate && ceiling !== undefined && estimate.min > ceiling;
  const error = errors.deadline;

  return (
    <div className="space-y-10">
      <fieldset aria-describedby={error ? "err-deadline" : undefined}>
        <legend className="font-display text-xl text-ink">
          {monthly ? "Quand souhaitez-vous démarrer ?" : "Quand aimeriez-vous que votre site soit en ligne ?"}
        </legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {p.deadlines.map((d) => (
            <ChoiceCard
              key={d.id}
              type="radio"
              id={`deadline-${d.id}`}
              name="deadline"
              value={d.id}
              checked={draft.deadline === d.id}
              onChange={() => update({ deadline: d.id })}
              title={d.label}
              description={monthly ? undefined : d.help}
              meta={monthly || d.multiplier === 1 ? undefined : `+ ${Math.round((d.multiplier - 1) * 100)} %`}
              invalid={!!error}
            />
          ))}
        </div>
        <GroupError id="err-deadline" message={error} />
      </fieldset>

      <fieldset aria-describedby="budget-hint">
        <legend className="font-display text-xl text-ink">
          Avez-vous un budget en tête ? <span className="font-sans text-base text-ink-muted">(facultatif)</span>
        </legend>
        <p id="budget-hint" className="mt-1 text-sm text-ink-muted">
          Cela m&apos;aide à vous proposer la solution la plus adaptée. Ça ne change pas l&apos;estimation.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {p.budgets.map((b) => (
            <ChoiceCard
              key={b.id}
              type="radio"
              id={`budget-${b.id}`}
              name="budget"
              value={b.id}
              checked={draft.budget === b.id}
              onChange={() => update({ budget: b.id })}
              title={b.label}
            />
          ))}
        </div>
        {budgetTight && (
          <Note>
            Votre budget est un peu en dessous de cette estimation. Pas d&apos;inquiétude : on peut commencer par
            l&apos;essentiel et ajouter le reste plus tard. Je vous proposerai des pistes dans le devis.
          </Note>
        )}
      </fieldset>
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mt-4 flex gap-3 rounded-md border border-line bg-surface-2 p-4 text-sm text-ink">
      <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
      <span>{children}</span>
    </p>
  );
}
