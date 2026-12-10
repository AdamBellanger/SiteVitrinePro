import { readFile } from "node:fs/promises";
import path from "node:path";
import { requireAdmin } from "@/lib/admin/auth";
import { ATTACHMENTS_DIR } from "@/lib/client-mail/inbox";
import { db } from "@/lib/db";

type Attachment = { id: string; filename: string; size: number; contentType: string; skipped?: boolean };

/**
 * Téléchargement d'une pièce jointe reçue d'un client. Toujours servie en téléchargement
 * (jamais affichée dans la page) et avec un type neutre : un fichier piégé ne peut pas
 * s'exécuter dans le contexte de l'admin.
 */
export async function GET(_request: Request, ctx: RouteContext<"/admin/pieces-jointes/[emailId]/[attId]">) {
  await requireAdmin();
  const { emailId, attId } = await ctx.params;
  if (!/^[a-z0-9]{10,40}$/i.test(emailId) || !/^[A-Za-z0-9_-]{16}$/.test(attId)) return new Response("Introuvable", { status: 404 });

  const email = await db.emailMessage.findUnique({ where: { id: emailId }, select: { attachments: true } });
  const att = (Array.isArray(email?.attachments) ? (email.attachments as Attachment[]) : []).find((a) => a.id === attId && !a.skipped);
  if (!att) return new Response("Introuvable", { status: 404 });

  let content: Buffer;
  try {
    content = await readFile(path.join(ATTACHMENTS_DIR, att.id));
  } catch {
    return new Response("Fichier supprimé", { status: 410 });
  }
  const ascii = att.filename.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "'");
  return new Response(new Uint8Array(content), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(att.filename)}`,
      "Content-Length": String(content.length),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
