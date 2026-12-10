"use server";

import { after } from "next/server";
import { z } from "@/lib/validation/zod";
import { site } from "@/content/site";
import { ContactAdminEmail } from "@/emails/contact-admin";
import { db } from "@/lib/db";
import { notifyAddress, sendMail } from "@/lib/mail";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { purgeExpiredData } from "@/lib/retention";
import { contactSchema, contactSubjects, type ContactInput } from "@/lib/validation/contact";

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

  // 4. Enregistrement (le message n'est jamais perdu, même si l'e-mail échoue)
  const { name, email, subject, message } = parsed.data;
  const subjectLabel = contactSubjects.find((s) => s.id === subject)?.label ?? subject;
  try {
    await db.contactMessage.create({ data: { name, email, subject, message } });
  } catch (error) {
    console.error("[contact] enregistrement impossible", error);
    return {
      ok: false,
      message: `Votre message n'a pas pu être envoyé, désolé. Écrivez-moi directement à ${site.contact.email}.`,
    };
  }

  // 5. Notification à Adam, après la réponse
  after(async () => {
    try {
      await sendMail({
        to: notifyAddress,
        replyTo: email,
        subject: `[Contact] ${subjectLabel} · ${name}`,
        react: ContactAdminEmail({ name, email, subjectLabel, message }),
      });
    } catch (error) {
      console.error("[contact] notification en échec", error);
    }
    await purgeExpiredData().catch((error) => console.error("[rgpd] purge en échec", error));
  });

  return { ok: true };
}
