"use server";

import { revalidatePath } from "next/cache";
import { z } from "@/lib/validation/zod";
import { requireAdmin } from "@/lib/admin/auth";
import { composableKinds } from "@/lib/client-mail/kinds";
import { syncInbox } from "@/lib/client-mail/inbox";
import { sendClientEmail } from "@/lib/client-mail/send";

export type SendEmailState =
  | { ok: true; status: "sent" | "outbox"; at: number }
  | { ok: false; error: string; at: number }
  | undefined;

const schema = z.object({
  targetType: z.enum(["quote", "contact"]),
  targetId: z.string().regex(/^[a-z0-9]{10,40}$/i),
  kind: z.enum(composableKinds),
  subject: z.string().trim().min(1, "Objet manquant.").max(200, "Objet trop long (200 caractères maximum)."),
  body: z.string().trim().min(10, "Message trop court.").max(20_000, "Message trop long."),
  attachPdf: z.literal("on").optional(),
  acceptButton: z.literal("on").optional(),
  progress: z.coerce.number().int().min(0).max(100).optional(),
});

export async function sendClientEmailAction(_: SendEmailState, formData: FormData): Promise<SendEmailState> {
  await requireAdmin();
  const parsed = schema.safeParse({
    targetType: formData.get("targetType"),
    targetId: formData.get("targetId"),
    kind: formData.get("kind"),
    subject: formData.get("subject"),
    body: formData.get("body"),
    attachPdf: formData.get("attachPdf") ?? undefined,
    acceptButton: formData.get("acceptButton") ?? undefined,
    progress: formData.get("progress") || undefined,
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Formulaire invalide.", at: Date.now() };
  const d = parsed.data;
  if (d.targetType === "contact" && (d.kind !== "reply" || d.attachPdf || d.acceptButton)) {
    return { ok: false, error: "Option indisponible pour un message de contact.", at: Date.now() };
  }

  try {
    const result = await sendClientEmail({
      target: { type: d.targetType, id: d.targetId },
      kind: d.kind,
      subject: d.subject,
      body: d.body,
      attachPdf: Boolean(d.attachPdf),
      acceptButton: Boolean(d.acceptButton),
      progress: d.kind === "progress" ? (d.progress ?? null) : null,
    });
    revalidatePath("/admin", "layout");
    if (result.status === "failed") return { ok: false, error: `L'envoi a échoué : ${result.error ?? "erreur inconnue"}. L'e-mail est conservé dans l'historique.`, at: Date.now() };
    return { ok: true, status: result.status, at: Date.now() };
  } catch (error) {
    console.error("[mail] envoi depuis l'admin", error);
    return { ok: false, error: "Envoi impossible : destinataire introuvable ou erreur serveur.", at: Date.now() };
  }
}

export type SyncState = { ok: boolean; message: string; at: number } | undefined;

export async function syncInboxAction(): Promise<SyncState> {
  await requireAdmin();
  const r = await syncInbox({ force: true });
  revalidatePath("/admin", "layout");
  if (!r.configured) return { ok: false, message: "Boîte mail non configurée (SMTP_USER / SMTP_PASS).", at: Date.now() };
  if (r.error) return { ok: false, message: `Relève impossible : ${r.error}`, at: Date.now() };
  return { ok: true, message: r.imported ? `${r.imported} nouvelle(s) réponse(s) importée(s).` : "Aucune nouvelle réponse.", at: Date.now() };
}
