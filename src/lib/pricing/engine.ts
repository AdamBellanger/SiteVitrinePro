import {
  pricingConfig as defaultConfig,
  type Billing,
  type PricingConfig,
  type ProjectTypeId,
} from "@/config/pricing.config";

/**
 * Moteur de prix — fonctions pures, sans dépendance à l'interface.
 * Toutes les règles viennent de pricing.config.ts.
 */

export type ContentKey = keyof PricingConfig["content"];

export type QuoteSelection = {
  projectType: ProjectTypeId;
  features: string[];
  content?: Partial<Record<ContentKey, string>>;
  deadline?: string;
};

export type EstimateLine = {
  kind: "base" | "feature" | "content" | "deadline";
  label: string;
  amount: number;
};

export type Estimate = {
  billing: Billing;
  lines: EstimateLine[];
  /** Somme avant majoration de délai */
  subtotal: number;
  multiplier: number;
  /** Total « central » (sert de base au devis PDF, jamais affiché seul au client) */
  total: number;
  /** Fourchette affichée */
  min: number;
  max: number;
  /** Acompte calculé sur le total */
  deposit: number;
};

const contentLabels: Record<ContentKey, string> = {
  logo: "Logo",
  texts: "Textes",
  photos: "Photos",
};

function roundTo(value: number, step: number, mode: "floor" | "ceil" | "round" = "round") {
  if (step <= 1) return Math[mode](value);
  return Math[mode](value / step) * step;
}

/** Options proposées pour un type de projet (hors options déjà incluses). */
export function featuresFor(projectType: ProjectTypeId, config: PricingConfig = defaultConfig) {
  return config.features.filter((f) => f.appliesTo.includes(projectType));
}

/** Options incluses d'office pour un type de projet. */
export function includedFeaturesFor(projectType: ProjectTypeId, config: PricingConfig = defaultConfig) {
  return config.features.filter((f) => f.includedIn?.includes(projectType));
}

export function hasContentStep(projectType: ProjectTypeId, config: PricingConfig = defaultConfig) {
  return config.contentStepFor.includes(projectType);
}

export function computeEstimate(selection: QuoteSelection, config: PricingConfig = defaultConfig): Estimate {
  const type = config.projectTypes.find((t) => t.id === selection.projectType);
  if (!type) throw new Error(`Type de projet inconnu : ${selection.projectType}`);

  const lines: EstimateLine[] = [{ kind: "base", label: type.label, amount: type.base }];

  // Options : seules celles applicables au type sont comptées (sécurité si l'état client est incohérent)
  const available = featuresFor(type.id, config);
  const chosen = new Set(selection.features);
  for (const feature of available) {
    if (chosen.has(feature.id)) {
      lines.push({ kind: "feature", label: feature.label, amount: feature.price });
    }
  }

  // Contenu & design
  if (hasContentStep(type.id, config) && selection.content) {
    for (const key of Object.keys(contentLabels) as ContentKey[]) {
      const answerId = selection.content[key];
      const answer = config.content[key].find((c) => c.id === answerId);
      if (answer && answer.price > 0) {
        lines.push({ kind: "content", label: `${contentLabels[key]} : ${answer.label}`, amount: answer.price });
      }
    }
  }

  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);

  // Majoration de délai : uniquement pour les prestations ponctuelles
  const deadline = config.deadlines.find((d) => d.id === selection.deadline);
  const multiplier = type.billing === "one-off" && deadline ? deadline.multiplier : 1;
  const total = Math.round(subtotal * multiplier);
  if (multiplier !== 1 && deadline) {
    lines.push({
      kind: "deadline",
      label: `Délai « ${deadline.label} » (+${Math.round((multiplier - 1) * 100)} %)`,
      amount: total - subtotal,
    });
  }

  // Fourchette : arrondie « vers l'extérieur » pour rester honnête
  const step = type.billing === "monthly" ? 5 : config.range.roundTo;
  const min = Math.max(type.base, roundTo(total * config.range.low, step, "floor"));
  const max = Math.max(min + step, roundTo(total * config.range.high, step, "ceil"));

  return {
    billing: type.billing,
    lines,
    subtotal,
    multiplier,
    total,
    min,
    max,
    deposit: type.billing === "one-off" ? Math.round(total * config.depositRate) : 0,
  };
}
