import { pricingConfig, type ProjectTypeId } from "@/config/pricing.config";
import type { Estimate } from "@/lib/pricing/engine";

/**
 * Brouillon du configurateur : conservé dans le navigateur (localStorage)
 * pour que le visiteur puisse reprendre là où il s'était arrêté. Jamais envoyé tant qu'il ne valide pas.
 */
export type QuoteDraft = {
  version: 1;
  step: number;
  projectType?: ProjectTypeId;
  features: string[];
  content: { logo?: string; texts?: string; photos?: string };
  deadline?: string;
  budget?: string;
  contact: { name: string; email: string; phone: string; company: string; message: string };
};

export const emptyDraft: QuoteDraft = {
  version: 1,
  step: 0,
  features: [],
  content: {},
  contact: { name: "", email: "", phone: "", company: "", message: "" },
};

const DRAFT_KEY = "devis:brouillon";
const SUMMARY_KEY = "devis:recapitulatif";

/** Le stockage peut être indisponible (navigation privée stricte, quotas) : on ne plante jamais. */
function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export function loadDraft(): QuoteDraft | null {
  return safe(() => {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuoteDraft;
    if (parsed?.version !== 1) return null;
    // Si les tranches de budget ont changé depuis l'enregistrement, on oublie l'ancienne réponse.
    const budget = pricingConfig.budgets.some((b) => b.id === parsed.budget) ? parsed.budget : undefined;
    return { ...emptyDraft, ...parsed, budget, contact: { ...emptyDraft.contact, ...parsed.contact } };
  }, null);
}

export function saveDraft(draft: QuoteDraft) {
  safe(() => localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)), undefined);
}

export function clearDraft() {
  safe(() => localStorage.removeItem(DRAFT_KEY), undefined);
}

/** Récapitulatif affiché sur la page de confirmation (session de l'onglet uniquement). */
export type QuoteSummary = {
  reference: string;
  firstName: string;
  email: string;
  projectLabel: string;
  lines: Estimate["lines"];
  min: number;
  max: number;
  billing: Estimate["billing"];
};

export function saveSummary(summary: QuoteSummary) {
  safe(() => sessionStorage.setItem(SUMMARY_KEY, JSON.stringify(summary)), undefined);
}

export function loadSummary(): QuoteSummary | null {
  return safe(() => {
    const raw = sessionStorage.getItem(SUMMARY_KEY);
    return raw ? (JSON.parse(raw) as QuoteSummary) : null;
  }, null);
}
