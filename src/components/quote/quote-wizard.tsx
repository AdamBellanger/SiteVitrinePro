"use client";

import { ArrowLeft, ArrowRight, ChevronUp, CircleAlert, RotateCcw } from "lucide-react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { submitQuote } from "@/app/(site)/devis/actions";
import { Button } from "@/components/ui/button";
import { pricingConfig, type ProjectTypeId } from "@/config/pricing.config";
import { computeEstimate, featuresFor, hasContentStep } from "@/lib/pricing/engine";
import { clearDraft, emptyDraft, loadDraft, saveDraft, saveSummary, type QuoteDraft } from "@/lib/quote/draft";
import { cn, formatEuro } from "@/lib/utils";
import { contentStepSchema, planningStepSchema, projectStepSchema, type ContactStepData } from "@/lib/validation/quote";
import { EstimatePanel, formatRange } from "./estimate-panel";
import { StepContact } from "./step-contact";
import { StepContent, StepFeatures, StepPlanning, StepProject } from "./steps";
import { WizardSkeleton } from "./wizard-skeleton";

type StepId = "project" | "features" | "content" | "planning" | "contact";

const stepMeta: Record<StepId, { label: string; title: string; intro: string }> = {
  project: { label: "Projet", title: "Quel est votre projet ?", intro: "Choisissez ce qui s'en rapproche le plus. Vous pourrez préciser ensuite." },
  features: { label: "Fonctionnalités", title: "De quoi avez-vous besoin ?", intro: "Cochez ce qui vous serait utile. Touchez ⓘ pour une explication simple." },
  content: { label: "Contenu", title: "Où en êtes-vous côté contenu ?", intro: "Pas de mauvaise réponse : je peux vous aider sur chaque point." },
  planning: { label: "Délai & budget", title: "Quand, et pour quel budget ?", intro: "Pour organiser mon planning et vous conseiller au mieux." },
  contact: { label: "Coordonnées", title: "Où vous envoyer votre devis ?", intro: "Je vous réponds personnellement sous 48 h ouvrées, avec un devis ferme." },
};

const FORM_ID = "quote-contact-form";
const subscribeNoop = () => () => {};
const validTypes = new Set(pricingConfig.projectTypes.map((t) => t.id));

/** Le configurateur ne s'affiche qu'une fois dans le navigateur (lecture du brouillon), avec un squelette entre-temps. */
export function QuoteWizard() {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  return mounted ? <Wizard /> : <WizardSkeleton />;
}

function initialDraft(): { draft: QuoteDraft; restored: boolean } {
  const saved = loadDraft();
  const fromUrl = new URLSearchParams(window.location.search).get("type") as ProjectTypeId | null;
  if (fromUrl && validTypes.has(fromUrl) && (!saved || saved.step === 0)) {
    return { draft: { ...(saved ?? emptyDraft), projectType: fromUrl, step: 1 }, restored: false };
  }
  if (saved && (saved.step > 0 || saved.projectType)) return { draft: saved, restored: true };
  return { draft: emptyDraft, restored: false };
}

function Wizard() {
  const router = useRouter();
  const [{ draft: startDraft, restored }] = useState(initialDraft);
  const [draft, setDraft] = useState<QuoteDraft>(startDraft);
  const [showRestored, setShowRestored] = useState(restored);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [direction, setDirection] = useState(1);
  const [serverError, setServerError] = useState("");
  const [pending, startTransition] = useTransition();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const submitted = useRef(false);

  // Next.js garde la page en mémoire (cachée) après la navigation vers /devis/merci :
  // une fois la demande envoyée, on repart d'un configurateur vide pour un éventuel retour.
  useLayoutEffect(
    () => () => {
      if (!submitted.current) return;
      submitted.current = false;
      setDraft(emptyDraft);
      setErrors({});
      setShowRestored(false);
    },
    [],
  );

  const steps = useMemo<StepId[]>(
    () => [
      "project",
      "features",
      // Tant que le type n'est pas choisi, on compte l'étape « Contenu » (cas le plus fréquent)
      ...(!draft.projectType || hasContentStep(draft.projectType) ? (["content"] as const) : []),
      "planning",
      "contact",
    ],
    [draft.projectType],
  );
  const stepIndex = Math.min(draft.step, steps.length - 1);
  const stepId = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;

  const estimate = useMemo(
    () =>
      draft.projectType
        ? computeEstimate({
            projectType: draft.projectType,
            features: draft.features,
            content: draft.content,
            deadline: draft.deadline,
          })
        : null,
    [draft.projectType, draft.features, draft.content, draft.deadline],
  );

  // Brouillon sauvegardé à chaque modification
  useEffect(() => saveDraft(draft), [draft]);

  // À chaque changement d'étape : focus sur le titre (lecteurs d'écran, clavier) et retour en haut
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [stepIndex]);

  const update = useCallback((patch: Partial<QuoteDraft>) => {
    setDraft((d) => {
      const next = { ...d, ...patch };
      // Changement de type : on retire les options qui ne s'appliquent plus
      if (patch.projectType && patch.projectType !== d.projectType) {
        const allowed = new Set(featuresFor(patch.projectType).map((f) => f.id));
        next.features = d.features.filter((f) => allowed.has(f));
      }
      return next;
    });
    setErrors({});
    setServerError("");
  }, []);

  const updateContact = useCallback((contact: QuoteDraft["contact"]) => setDraft((d) => ({ ...d, contact })), []);

  const goTo = (index: number) => {
    setDirection(index > stepIndex ? 1 : -1);
    setErrors({});
    setDetailsOpen(false);
    setDraft((d) => ({ ...d, step: index }));
  };

  /** Valide l'étape courante ; renvoie false et affiche les erreurs si besoin. */
  const validateStep = (): boolean => {
    let result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } } = { success: true };
    if (stepId === "project") result = projectStepSchema.safeParse(draft);
    if (stepId === "content") result = contentStepSchema.safeParse({ content: draft.content });
    if (stepId === "planning") result = planningStepSchema.safeParse(draft);
    if (result.success) return true;

    const next: Record<string, string> = {};
    for (const issue of result.error?.issues ?? []) next[issue.path.join(".")] ??= issue.message;
    setErrors(next);
    // Focus sur le premier choix du premier groupe en erreur
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    return false;
  };

  const next = () => {
    if (validateStep()) goTo(stepIndex + 1);
  };

  const submit = (contact: ContactStepData) => {
    setServerError("");
    startTransition(async () => {
      const result = await submitQuote({
        projectType: draft.projectType!,
        features: draft.features,
        content: draft.content,
        deadline: draft.deadline as string,
        budget: draft.budget,
        contact,
      });
      if (!result.ok) {
        setServerError(result.message);
        return;
      }
      saveSummary({
        reference: result.reference ?? "",
        firstName: contact.name.split(" ")[0],
        email: contact.email,
        projectLabel: result.projectLabel,
        lines: result.estimate.lines,
        min: result.estimate.min,
        max: result.estimate.max,
        billing: result.estimate.billing,
      });
      clearDraft();
      submitted.current = true;
      router.push("/devis/merci");
    });
  };

  const restart = () => {
    clearDraft();
    setShowRestored(false);
    setDirection(-1);
    setErrors({});
    setDraft(emptyDraft);
  };

  const meta = stepMeta[stepId];

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-12">
          <div className="min-w-0">
            {/* Progression */}
            <div>
              <div className="flex items-center justify-between text-sm">
                <p className="font-semibold text-ink">
                  Étape {stepIndex + 1} sur {steps.length}
                  <span className="font-normal text-ink-muted"> · {meta.label}</span>
                </p>
                {(draft.projectType || stepIndex > 0) && (
                  <button
                    type="button"
                    onClick={restart}
                    className="inline-flex min-h-tap items-center gap-1.5 text-ink-muted hover:text-ink"
                  >
                    <RotateCcw aria-hidden="true" className="size-3.5" />
                    Recommencer
                  </button>
                )}
              </div>
              <div
                role="progressbar"
                aria-label="Progression du devis"
                aria-valuemin={1}
                aria-valuemax={steps.length}
                aria-valuenow={stepIndex + 1}
                aria-valuetext={`Étape ${stepIndex + 1} sur ${steps.length} : ${meta.label}`}
                className="mt-2 flex gap-1.5"
              >
                {steps.map((s, i) => (
                  <span
                    key={s}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-colors duration-500",
                      i <= stepIndex ? "bg-primary" : "bg-surface-2",
                    )}
                  />
                ))}
              </div>
            </div>

            {showRestored && (
              <p role="status" className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface p-3 pl-4 text-sm text-ink-muted">
                Vous reprenez là où vous vous étiez arrêté.
                <button type="button" onClick={() => setShowRestored(false)} className="min-h-tap px-2 font-semibold text-ink">
                  OK
                </button>
              </p>
            )}

            {/* Étape courante */}
            <div className="relative mt-8 scroll-mt-28">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <m.div
                  key={stepId}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -24 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-28 text-h2 text-ink focus:outline-none">
                    {meta.title}
                  </h2>
                  <p className="mt-3 text-ink-muted">{meta.intro}</p>

                  <div className="mt-8">
                    {stepId === "project" && <StepProject draft={draft} update={update} errors={errors} />}
                    {stepId === "features" && <StepFeatures draft={draft} update={update} errors={errors} />}
                    {stepId === "content" && <StepContent draft={draft} update={update} errors={errors} />}
                    {stepId === "planning" && (
                      <StepPlanning draft={draft} update={update} errors={errors} estimate={estimate} />
                    )}
                    {stepId === "contact" && (
                      <StepContact formId={FORM_ID} defaultValues={draft.contact} onChange={updateContact} onValid={submit} />
                    )}
                  </div>
                </m.div>
              </AnimatePresence>
            </div>

            {serverError && (
              <p role="alert" className="mt-6 flex gap-3 rounded-md border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
                <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {serverError}
              </p>
            )}

            {/* Navigation : barre collante en bas sur mobile (avec l'estimation), simple rangée sur ordinateur */}
            <div className="sticky bottom-0 z-20 -mx-5 mt-10 border-t border-line bg-paper/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:-mx-8 sm:px-8 short:static lg:static lg:mx-0 lg:border-t-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              {estimate && (
                <div className="lg:hidden">
                  <button
                    type="button"
                    aria-expanded={detailsOpen}
                    aria-controls="mobile-estimate-details"
                    onClick={() => setDetailsOpen((v) => !v)}
                    className="flex min-h-tap w-full items-center justify-between gap-3 text-left"
                  >
                    <span>
                      <span className="block text-xs text-ink-muted">Estimation indicative</span>
                      <span aria-live="polite" className="tabular font-display text-xl text-ink">
                        {formatRange(estimate)}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 text-sm font-semibold text-ink-muted">
                      Détail
                      <ChevronUp aria-hidden="true" className={cn("size-4 transition-transform", !detailsOpen && "rotate-180")} />
                    </span>
                  </button>
                  <div id="mobile-estimate-details" hidden={!detailsOpen} className="max-h-[45vh] overflow-y-auto pb-3">
                    <ul className="space-y-1.5 border-t border-line pt-3 text-sm">
                      {estimate.lines.map((l) => (
                        <li key={l.label} className="flex justify-between gap-4 text-ink-muted">
                          <span>{l.label}</span>
                          <span className="tabular shrink-0">{formatEuro(l.amount)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 text-xs text-ink-muted">Devis ferme sous 48 h, gratuit et sans engagement.</p>
                  </div>
                </div>
              )}

              <div className="mt-2 flex items-center gap-3 lg:mt-0">
                {stepIndex > 0 && (
                  <Button variant="secondary" size="lg" onClick={() => goTo(stepIndex - 1)} className="px-5" disabled={pending}>
                    <ArrowLeft />
                    <span className="max-sm:sr-only">Retour</span>
                  </Button>
                )}
                {isLast ? (
                  <Button type="submit" form={FORM_ID} size="lg" className="flex-1 lg:flex-none" disabled={pending}>
                    {pending ? "Envoi en cours…" : "Recevoir mon devis gratuit"}
                    {!pending && <ArrowRight />}
                  </Button>
                ) : (
                  <Button size="lg" onClick={next} className="flex-1 lg:flex-none">
                    Continuer
                    <ArrowRight />
                  </Button>
                )}
              </div>
            </div>
          </div>

          <aside aria-label="Estimation" className="hidden lg:block">
            <div className="sticky top-28">
              <EstimatePanel estimate={estimate} />
            </div>
          </aside>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}
