import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { render } from "@react-email/render";
import nodemailer, { type Transporter } from "nodemailer";
import type { ReactElement } from "react";
import { site } from "@/content/site";

/**
 * Envoi d'e-mails en SMTP (Gmail par défaut, avec un mot de passe d'application).
 * Sans identifiants SMTP (développement), rien ne part : chaque e-mail est enregistré
 * dans data/outbox/ (HTML + pièces jointes) pour pouvoir le relire.
 */

export type Mail = {
  to: string;
  subject: string;
  react: ReactElement;
  /** « Répondre » dans la messagerie écrit à cette adresse */
  replyTo?: string;
  attachments?: { filename: string; content: Buffer; contentType?: string }[];
  /** En-têtes de fil de discussion : les réponses du client se rattachent au bon échange */
  messageId?: string;
  inReplyTo?: string;
  references?: string[];
};

/** Adresse qui reçoit les notifications (nouveau devis, nouveau message) */
export const notifyAddress = process.env.NOTIFY_TO || site.contact.email;

/** Adresse d'envoi (et de réception des réponses) */
export const senderAddress = process.env.SMTP_USER || site.contact.email;

/** Domaine utilisé pour fabriquer les identifiants d'e-mails (Message-ID) */
export function messageIdDomain() {
  return (process.env.SMTP_USER?.split("@")[1] ?? new URL(site.url).hostname) || "localhost";
}

export function smtpConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transporter: Transporter | null = null;
function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST ?? "smtp.gmail.com",
      port,
      // 465 = TLS dès la connexion ; 587 = STARTTLS
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export async function sendMail(mail: Mail) {
  const [html, text] = await Promise.all([render(mail.react), render(mail.react, { plainText: true })]);

  if (!smtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      console.warn("[mail] SMTP non configuré : e-mail non envoyé →", mail.subject);
    }
    await saveToOutbox(mail, html);
    return { delivered: false as const };
  }

  await getTransporter().sendMail({
    from: { name: site.name, address: process.env.SMTP_USER! },
    to: mail.to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    html,
    text,
    attachments: mail.attachments,
    messageId: mail.messageId,
    inReplyTo: mail.inReplyTo,
    references: mail.references,
  });
  return { delivered: true as const };
}

async function saveToOutbox(mail: Mail, html: string) {
  const dir = path.join(process.cwd(), "data", "outbox");
  await mkdir(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const slug = mail.subject
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .slice(0, 60);
  const base = `${stamp}-${slug}`;
  const header = `<!-- À : ${mail.to} | Répondre à : ${mail.replyTo ?? "-"} | Objet : ${mail.subject} -->\n`;
  await writeFile(path.join(dir, `${base}.html`), header + html, "utf8");
  for (const a of mail.attachments ?? []) {
    await writeFile(path.join(dir, `${base}-${a.filename}`), a.content);
  }
  console.info(`[mail] (dev) enregistré dans data/outbox/${base}.html → ${mail.to}`);
}
