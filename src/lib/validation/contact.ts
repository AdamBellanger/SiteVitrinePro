import { z } from "@/lib/validation/zod";

/** Schéma partagé navigateur + serveur : mêmes règles, mêmes messages en français. */

export const contactSubjects = [
  { id: "projet", label: "J'ai un projet de site" },
  { id: "question", label: "J'ai une question" },
  { id: "maintenance", label: "Mon site existant a besoin d'aide" },
  { id: "autre", label: "Autre" },
] as const;

const subjectIds = contactSubjects.map((s) => s.id) as [string, ...string[]];

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Indiquez votre nom (2 caractères minimum).")
    .max(100, "Ce nom est un peu long (100 caractères maximum)."),
  email: z
    .string()
    .trim()
    .min(1, "Indiquez votre adresse e-mail pour que je puisse vous répondre.")
    .pipe(z.email("Cette adresse e-mail ne semble pas valide. Exemple : nom@entreprise.fr")),
  subject: z.enum(subjectIds, "Choisissez le sujet de votre message."),
  message: z
    .string()
    .trim()
    .min(10, "Votre message est un peu court : 10 caractères minimum.")
    .max(5000, "Votre message est trop long : 5 000 caractères maximum."),
  /** Pot de miel : doit rester vide */
  website: z.string().max(0).optional(),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
