import { z } from "@/lib/validation/zod";
import { pricingConfig as p, type ProjectTypeId } from "@/config/pricing.config";

/**
 * Schémas du configurateur de devis — partagés navigateur + serveur.
 * Le serveur revalide tout et recalcule le prix : le navigateur n'est jamais cru sur parole.
 */

const projectTypeIds = p.projectTypes.map((t) => t.id) as [ProjectTypeId, ...ProjectTypeId[]];
const deadlineIds = p.deadlines.map((d) => d.id) as [string, ...string[]];
const budgetIds = p.budgets.map((b) => b.id) as [string, ...string[]];
const featureIds = new Set(p.features.map((f) => f.id));

const answerOf = (key: keyof typeof p.content) =>
  z.enum(p.content[key].map((c) => c.id) as [string, ...string[]], "Choisissez une réponse.");

/** Étape 1 */
export const projectStepSchema = z.object({
  projectType: z.enum(projectTypeIds, "Choisissez un type de projet pour continuer."),
});

/** Étape 2 */
export const featuresStepSchema = z.object({
  features: z
    .array(z.string())
    .max(30)
    .refine((ids) => ids.every((id) => featureIds.has(id)), "Option inconnue."),
});

/** Étape 3 (sites et applications uniquement) */
export const contentStepSchema = z.object({
  content: z.object({
    logo: answerOf("logo"),
    texts: answerOf("texts"),
    photos: answerOf("photos"),
  }),
});

/** Étape 4 */
export const planningStepSchema = z.object({
  deadline: z.enum(deadlineIds, "Indiquez quand vous aimeriez démarrer."),
  budget: z.enum(budgetIds).optional(),
});

const phoneRegex = /^[+]?[0-9 ().-]{8,20}$/;

/** Étape 5 */
export const contactStepSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom (2 caractères minimum).").max(100, "100 caractères maximum."),
  email: z
    .string()
    .trim()
    .min(1, "Indiquez votre e-mail : c'est là que vous recevrez votre devis.")
    .pipe(z.email("Cette adresse e-mail ne semble pas valide. Exemple : nom@entreprise.fr")),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || phoneRegex.test(v), "Ce numéro ne semble pas valide. Exemple : 06 12 34 56 78")
    .optional(),
  company: z.string().trim().max(120, "120 caractères maximum.").optional(),
  message: z.string().trim().max(3000, "Votre message est trop long : 3 000 caractères maximum.").optional(),
  /** Pot de miel anti-spam : doit rester vide */
  website: z.string().max(0).optional(),
});

/** Demande complète, validée côté serveur */
export const quoteRequestSchema = projectStepSchema
  .extend(featuresStepSchema.shape)
  .extend({ content: contentStepSchema.shape.content.partial().optional() })
  .extend(planningStepSchema.shape)
  .extend({ contact: contactStepSchema });

export type ContactStepInput = z.input<typeof contactStepSchema>;
export type ContactStepData = z.output<typeof contactStepSchema>;
export type QuoteRequestInput = z.input<typeof quoteRequestSchema>;
export type QuoteRequest = z.output<typeof quoteRequestSchema>;
