import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { ImapFlow } from "imapflow";
import { simpleParser, type ParsedMail } from "mailparser";
import { randomToken } from "@/lib/admin/crypto";
import { db } from "@/lib/db";
import { senderAddress, smtpConfigured } from "@/lib/mail";

/**
 * Relève des réponses des clients dans la boîte de réception (IMAP, Gmail par défaut).
 *
 * Confidentialité : seuls les e-mails qui répondent à un échange connu (en-têtes In-Reply-To /
 * References) ou qui viennent de l'adresse d'un client (devis ou message de contact) sont importés.
 * Le reste de la boîte n'est ni lu en détail ni enregistré. Aucun e-mail n'est modifié ni marqué
 * comme lu sur le serveur.
 *
 * Sécurité : seul le texte brut est conservé (jamais le HTML) ; pièces jointes limitées en nombre
 * et en taille, stockées hors du dossier public et servies uniquement en téléchargement.
 */

export const ATTACHMENTS_DIR = path.join(process.cwd(), "data", "mail-attachments");
const MAX_ATTACHMENTS = 10;
const MAX_ATTACHMENT_BYTES = 15 * 1024 * 1024;
const MAX_BODY = 20_000;
const FIRST_SYNC_DAYS = 30;
const MAX_PER_RUN = 200;
const THROTTLE_MS = 2 * 60_000;

export function inboxConfigured() {
  return smtpConfigured() && process.env.IMAP_ENABLED !== "false";
}

/* ── Analyse d'un e-mail reçu ────────────────────────────── */

function normalizeId(id: string | undefined | null) {
  const t = id?.trim();
  if (!t) return null;
  return t.startsWith("<") ? t : `<${t}>`;
}

/** Retire la citation du message précédent (« Le … a écrit : », « On … wrote: », lignes « > ») */
export function stripQuotedReply(text: string) {
  let t = text.replace(/\r\n/g, "\n");
  const markers = [
    /\n[^\n]*(?:Le|On)\s[^\n]*(?:\n[^\n]*)?\s(?:a écrit|wrote)\s?:\s*\n/,
    /\n-{2,}\s*(?:Original Message|Message d'origine)\s*-{2,}/i,
    /\n_{10,}\s*\n(?:De|From)\s?:/,
    /\n(?:De|From)\s?:[^\n]*\n(?:Envoyé|Sent|Date)\s?:/,
  ];
  for (const m of markers) {
    const match = m.exec(t);
    if (match) t = t.slice(0, match.index);
  }
  t = t
    .split("\n")
    .filter((line) => !line.startsWith(">"))
    .join("\n");
  return t.replace(/\n{3,}/g, "\n\n").trim();
}

function safeFilename(name: string | undefined) {
  const clean = (name ?? "piece-jointe").normalize("NFKC").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim();
  return clean.slice(0, 120) || "piece-jointe";
}

async function findTarget(parsed: ParsedMail, from: string) {
  const refs = [parsed.inReplyTo, ...(Array.isArray(parsed.references) ? parsed.references : parsed.references ? [parsed.references] : [])]
    .map(normalizeId)
    .filter((x): x is string => Boolean(x));
  if (refs.length) {
    const known = await db.emailMessage.findFirst({
      where: { messageId: { in: refs.slice(-30) } },
      orderBy: { createdAt: "desc" },
      select: { quoteId: true, contactId: true, messageId: true },
    });
    if (known && (known.quoteId || known.contactId)) return { quoteId: known.quoteId, contactId: known.contactId, inReplyTo: known.messageId };
  }
  const emails = Array.from(new Set([from, from.toLowerCase()]));
  const quote = await db.quote.findFirst({ where: { email: { in: emails } }, orderBy: { createdAt: "desc" }, select: { id: true } });
  if (quote) return { quoteId: quote.id, contactId: null, inReplyTo: normalizeId(parsed.inReplyTo) };
  const contact = await db.contactMessage.findFirst({ where: { email: { in: emails } }, orderBy: { createdAt: "desc" }, select: { id: true } });
  if (contact) return { quoteId: null, contactId: contact.id, inReplyTo: normalizeId(parsed.inReplyTo) };
  return null;
}

/**
 * Importe un e-mail brut s'il concerne un client. Renvoie "imported", ou la raison de l'ignorer.
 * Exporté pour les tests.
 */
export async function ingestEmail(source: Buffer) {
  const parsed = await simpleParser(source, { skipImageLinks: true, skipTextLinks: true });
  const from = parsed.from?.value[0]?.address?.trim();
  if (!from) return "no-sender" as const;
  if (from.toLowerCase() === senderAddress.toLowerCase()) return "own" as const;

  const auto = parsed.headers.get("auto-submitted");
  if (typeof auto === "string" && auto.toLowerCase() !== "no") return "automatic" as const;

  const messageId = normalizeId(parsed.messageId) ?? `<sans-id-${createHash("sha256").update(source).digest("hex").slice(0, 32)}@import>`;
  if (await db.emailMessage.findUnique({ where: { messageId }, select: { id: true } })) return "duplicate" as const;

  const target = await findTarget(parsed, from);
  if (!target) return "unknown-sender" as const;

  const text = stripQuotedReply(parsed.text ?? "").slice(0, MAX_BODY) || "(message sans texte)";

  // Pièces jointes (hors images intégrées à la mise en page)
  const files = parsed.attachments.filter((a) => !a.related).slice(0, MAX_ATTACHMENTS);
  const attachments: { id: string; filename: string; size: number; contentType: string; skipped?: boolean }[] = [];
  if (files.length) await mkdir(ATTACHMENTS_DIR, { recursive: true });
  for (const a of files) {
    const meta = { id: randomToken(12), filename: safeFilename(a.filename), size: a.size, contentType: a.contentType || "application/octet-stream" };
    if (a.size > MAX_ATTACHMENT_BYTES) {
      attachments.push({ ...meta, skipped: true });
      continue;
    }
    await writeFile(path.join(ATTACHMENTS_DIR, meta.id), a.content);
    attachments.push(meta);
  }

  const to = parsed.to ? (Array.isArray(parsed.to) ? parsed.to : [parsed.to]).flatMap((t) => t.value.map((v) => v.address)).filter(Boolean)[0] : null;
  await db.emailMessage.create({
    data: {
      direction: "in",
      kind: "reply",
      quoteId: target.quoteId,
      contactId: target.contactId,
      fromEmail: from.slice(0, 254),
      toEmail: (to ?? senderAddress).slice(0, 254),
      subject: (parsed.subject ?? "(sans objet)").slice(0, 300),
      body: text,
      attachments: attachments.length ? attachments : undefined,
      status: "received",
      messageId,
      inReplyTo: target.inReplyTo,
      createdAt: parsed.date && !Number.isNaN(parsed.date.getTime()) ? parsed.date : new Date(),
    },
  });
  if (target.contactId) await db.contactMessage.update({ where: { id: target.contactId }, data: { handled: false } });
  return "imported" as const;
}

/* ── Synchronisation IMAP ────────────────────────────────── */

let running: Promise<SyncResult> | null = null;
type SyncResult = { configured: boolean; imported: number; error?: string; skipped?: boolean };

export function syncInbox({ force = false } = {}): Promise<SyncResult> {
  if (!inboxConfigured()) return Promise.resolve({ configured: false, imported: 0 });
  running ??= run(force).finally(() => {
    running = null;
  });
  return running;
}

async function run(force: boolean): Promise<SyncResult> {
  const state = await db.mailboxSync.findUnique({ where: { id: 1 } });
  if (!force && state && Date.now() - state.lastSyncAt.getTime() < THROTTLE_MS) return { configured: true, imported: 0, skipped: true };

  const client = new ImapFlow({
    host: process.env.IMAP_HOST ?? "imap.gmail.com",
    port: Number(process.env.IMAP_PORT ?? 993),
    secure: true,
    auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS! },
    logger: false,
    connectionTimeout: 15_000,
  });

  let imported = 0;
  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    try {
      const mailbox = client.mailbox;
      if (!mailbox) throw new Error("Boîte de réception introuvable");
      const uidValidity = mailbox.uidValidity.toString();
      const sameBox = state?.uidValidity === uidValidity;

      const uids = sameBox
        ? ((await client.search({ uid: `${state.lastUid + 1}:*` }, { uid: true })) || []).filter((u) => u > state.lastUid)
        : (await client.search({ since: new Date(Date.now() - FIRST_SYNC_DAYS * 86_400_000) }, { uid: true })) || [];
      const batch = uids.sort((a, b) => a - b).slice(0, MAX_PER_RUN);
      let lastUid = sameBox ? state.lastUid : 0;

      if (batch.length) {
        for await (const msg of client.fetch(batch, { uid: true, source: true }, { uid: true })) {
          if (msg.source) {
            try {
              if ((await ingestEmail(msg.source)) === "imported") imported++;
            } catch (error) {
              console.error(`[boîte mail] e-mail ${msg.uid} ignoré`, error);
            }
          }
          lastUid = Math.max(lastUid, msg.uid);
        }
      }
      if (!sameBox && !batch.length) lastUid = Math.max(0, mailbox.uidNext - 1);

      await db.mailboxSync.upsert({
        where: { id: 1 },
        create: { id: 1, uidValidity, lastUid, lastSyncAt: new Date() },
        update: { uidValidity, lastUid, lastSyncAt: new Date(), lastError: null },
      });
    } finally {
      lock.release();
    }
    await client.logout();
    return { configured: true, imported };
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 300) : "erreur inconnue";
    console.error("[boîte mail] relève impossible", error);
    await db.mailboxSync
      .upsert({
        where: { id: 1 },
        create: { id: 1, uidValidity: "", lastUid: 0, lastSyncAt: new Date(), lastError: message },
        update: { lastSyncAt: new Date(), lastError: message },
      })
      .catch(() => {});
    client.close();
    return { configured: true, imported, error: message };
  }
}

export async function inboxStatus() {
  if (!inboxConfigured()) return { configured: false as const };
  const state = await db.mailboxSync.findUnique({ where: { id: 1 } });
  return { configured: true as const, lastSyncAt: state?.lastSyncAt ?? null, lastError: state?.lastError ?? null };
}

/* ── Pièces jointes orphelines (devis ou message supprimé) ── */

export async function sweepOrphanAttachments() {
  let files: string[];
  try {
    files = await readdir(ATTACHMENTS_DIR);
  } catch {
    return 0;
  }
  const rows = await db.emailMessage.findMany({ where: { direction: "in" }, select: { attachments: true } });
  const known = new Set(rows.flatMap((r) => (Array.isArray(r.attachments) ? (r.attachments as { id: string }[]).map((a) => a.id) : [])));
  let removed = 0;
  for (const f of files) {
    if (!known.has(f)) {
      await rm(path.join(ATTACHMENTS_DIR, f), { force: true });
      removed++;
    }
  }
  return removed;
}
