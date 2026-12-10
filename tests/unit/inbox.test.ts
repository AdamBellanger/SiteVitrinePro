import { rm } from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ATTACHMENTS_DIR, ingestEmail, stripQuotedReply } from "@/lib/client-mail/inbox";
import { db } from "@/lib/db";

/** Fabrique un e-mail brut (RFC 5322) comme ceux renvoyés par le serveur IMAP. */
function rawEmail(h: { from: string; subject?: string; messageId?: string; inReplyTo?: string; extra?: string }, body: string, attachment?: { name: string; content: string }) {
  const headers = [
    `From: Client <${h.from}>`,
    "To: Adam <adam@exemple.test>",
    `Subject: ${h.subject ?? "Re: votre devis"}`,
    "Date: Wed, 09 Dec 2026 10:00:00 +0100",
    h.messageId ? `Message-ID: ${h.messageId}` : null,
    h.inReplyTo ? `In-Reply-To: ${h.inReplyTo}` : null,
    h.extra ?? null,
    "MIME-Version: 1.0",
  ].filter(Boolean);
  if (!attachment) return Buffer.from([...headers, "Content-Type: text/plain; charset=utf-8", "", body].join("\r\n"));
  const b = "frontiere";
  return Buffer.from(
    [
      ...headers,
      `Content-Type: multipart/mixed; boundary="${b}"`,
      "",
      `--${b}`,
      "Content-Type: text/plain; charset=utf-8",
      "",
      body,
      `--${b}`,
      `Content-Type: application/pdf; name="${attachment.name}"`,
      `Content-Disposition: attachment; filename="${attachment.name}"`,
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from(attachment.content).toString("base64"),
      `--${b}--`,
    ].join("\r\n"),
  );
}

let quoteId = "";
let contactId = "";

beforeAll(async () => {
  const quote = await db.quote.create({
    data: {
      number: "DEV-TEST-001",
      validUntil: new Date(Date.now() + 30 * 86_400_000),
      projectType: "vitrine",
      features: [],
      deadline: "standard",
      name: "Marie Dupont",
      email: "marie@client.test",
      billing: "one-off",
      lines: [],
      subtotal: 490,
      multiplier: 1,
      total: 490,
      min: 450,
      max: 600,
      deposit: 147,
    },
  });
  quoteId = quote.id;
  await db.emailMessage.create({
    data: { direction: "out", kind: "quote", quoteId, fromEmail: "adam@exemple.test", toEmail: "marie@client.test", subject: "Votre devis", body: "…", status: "sent", messageId: "<devis-1@exemple.test>" },
  });
  const contact = await db.contactMessage.create({
    data: { name: "Jean Martin", email: "jean@client.test", subject: "question", message: "Bonjour, une question.", handled: true },
  });
  contactId = contact.id;
});

afterAll(async () => {
  const withFiles = await db.emailMessage.findMany({ where: { attachments: { not: undefined } }, select: { attachments: true } });
  for (const e of withFiles) for (const a of (e.attachments as { id: string }[] | null) ?? []) await rm(path.join(ATTACHMENTS_DIR, a.id), { force: true });
  await db.$disconnect();
});

describe("retrait de la citation", () => {
  it("coupe à « Le … a écrit : » (Gmail en français)", () => {
    expect(stripQuotedReply("D'accord pour moi.\n\nLe mer. 9 déc. 2026 à 10:00, Adam <a@b.fr> a écrit :\n> Bonjour\n> Voici le devis")).toBe("D'accord pour moi.");
  });

  it("coupe à « On … wrote: » et retire les lignes citées", () => {
    expect(stripQuotedReply("Thanks!\r\nOn Wed, Dec 9, 2026 at 10:00 AM Adam\r\n<a@b.fr> wrote:\r\n> Hello")).toBe("Thanks!");
    expect(stripQuotedReply("Oui\n> ancien message\nMerci")).toBe("Oui\nMerci");
  });

  it("coupe aux blocs « De : … Envoyé : » d'Outlook", () => {
    expect(stripQuotedReply("Parfait.\n\nDe : Adam\nEnvoyé : mercredi\nObjet : devis")).toBe("Parfait.");
  });
});

describe("import des réponses des clients", () => {
  it("rattache une réponse au fil grâce à In-Reply-To", async () => {
    const r = await ingestEmail(rawEmail({ from: "autre-adresse@client.test", messageId: "<r1@client.test>", inReplyTo: "<devis-1@exemple.test>" }, "Je valide.\n\nLe 9 déc. Adam a écrit :\n> devis"));
    expect(r).toBe("imported");
    const saved = await db.emailMessage.findUnique({ where: { messageId: "<r1@client.test>" } });
    expect(saved).toMatchObject({ direction: "in", quoteId, body: "Je valide.", status: "received", inReplyTo: "<devis-1@exemple.test>" });
  });

  it("rattache par l'adresse de l'expéditeur, et rouvre un message de contact traité", async () => {
    expect(await ingestEmail(rawEmail({ from: "JEAN@client.test".toLowerCase(), messageId: "<r2@client.test>" }, "Merci pour la réponse"))).toBe("imported");
    expect((await db.emailMessage.findUnique({ where: { messageId: "<r2@client.test>" } }))?.contactId).toBe(contactId);
    expect((await db.contactMessage.findUnique({ where: { id: contactId } }))?.handled).toBe(false);
  });

  it("n'enregistre JAMAIS les e-mails d'inconnus (boîte personnelle préservée)", async () => {
    const before = await db.emailMessage.count();
    expect(await ingestEmail(rawEmail({ from: "newsletter@pub.test", messageId: "<pub@pub.test>" }, "Promo !"))).toBe("unknown-sender");
    expect(await db.emailMessage.count()).toBe(before);
  });

  it("ignore les doublons, ses propres e-mails et les réponses automatiques", async () => {
    expect(await ingestEmail(rawEmail({ from: "marie@client.test", messageId: "<r1@client.test>" }, "bis"))).toBe("duplicate");
    expect(await ingestEmail(rawEmail({ from: "adam@exemple.test", messageId: "<moi@x>" }, "copie"))).toBe("own");
    expect(await ingestEmail(rawEmail({ from: "marie@client.test", messageId: "<auto@x>", extra: "Auto-Submitted: auto-replied" }, "Je suis absente"))).toBe("automatic");
  });

  it("ne garde que le texte (jamais le HTML) et neutralise le nom des pièces jointes", async () => {
    const r = await ingestEmail(
      rawEmail({ from: "marie@client.test", messageId: "<r3@client.test>" }, "<script>alert(1)</script> Voici le logo", { name: "../../logo<x>.pdf", content: "%PDF-1.4 test" }),
    );
    expect(r).toBe("imported");
    const saved = await db.emailMessage.findUnique({ where: { messageId: "<r3@client.test>" } });
    expect(saved?.body).toBe("<script>alert(1)</script> Voici le logo"); // stocké en texte brut, affiché échappé par React
    const [att] = saved?.attachments as { id: string; filename: string; size: number }[];
    expect(att.filename).not.toMatch(/[\/<>]/);
    expect(att.id).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(att.size).toBeGreaterThan(0);
  });
});
