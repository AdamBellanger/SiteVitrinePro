"use server";

import { z } from "zod";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { contactSchema, type ContactInput } from "@/lib/validation/contact";

export type ContactResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Partial<Record<keyof ContactInput, string>> };

export async function sendContactMessage(input: ContactInput): Promise<ContactResult> {
  // 1. Pot de miel : on fait comme si tout allait bien pour ne pas renseigner le robot
  if (input.website) return { ok: true };

  // 2. Limitation : 5 messages par tranche de 10 minutes et par adresse IP
  const ip = await getClientIp();
  const limited = rateLimit(`contact:${ip}`, { limit: 5, windowMs: 10 * 60_000 });
  if (!limited.ok) {
    return {
      ok: false,
      message: "Vous avez envoyé plusieurs messages en peu de temps. Merci de réessayer dans quelques minutes.",
    };
  }

  // 3. Validation serveur (on ne fait jamais confiance au navigateur)
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors;
    return {
      ok: false,
      message: "Certains champs sont à corriger.",
      fieldErrors: Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0]])),
    };
  }

  // 4. Envoi : branché sur le service d'e-mail au jalon 4 (Resend / SMTP)
  console.info("[contact] nouveau message", { from: parsed.data.email, subject: parsed.data.subject });

  return { ok: true };
}
