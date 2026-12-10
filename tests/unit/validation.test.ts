import { describe, expect, it } from "vitest";
import { contactSchema } from "@/lib/validation/contact";
import { contactStepSchema, quoteRequestSchema } from "@/lib/validation/quote";

const contact = { name: "Marie Dupont", email: "marie@exemple.fr", phone: "06 12 34 56 78", company: "", message: "" };
const request = { projectType: "vitrine", features: ["blog"], deadline: "standard", contact };

describe("validation du devis", () => {
  it("accepte une demande complète et nettoie les espaces", () => {
    const r = quoteRequestSchema.parse({ ...request, contact: { ...contact, name: "  Marie Dupont  " } });
    expect(r.contact.name).toBe("Marie Dupont");
  });

  it("refuse un type de projet, une option ou un délai inventés", () => {
    expect(quoteRequestSchema.safeParse({ ...request, projectType: "fusee" }).success).toBe(false);
    expect(quoteRequestSchema.safeParse({ ...request, features: ["gratuit"] }).success).toBe(false);
    expect(quoteRequestSchema.safeParse({ ...request, deadline: "hier" }).success).toBe(false);
  });

  it("donne des messages d'erreur en français", () => {
    const r = contactStepSchema.safeParse({ ...contact, email: "pas-un-email" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toMatch(/ne semble pas valide/);
  });

  it("accepte un téléphone vide ou au format français, refuse le reste", () => {
    expect(contactStepSchema.safeParse({ ...contact, phone: "" }).success).toBe(true);
    expect(contactStepSchema.safeParse({ ...contact, phone: "+33 6 12 34 56 78" }).success).toBe(true);
    expect(contactStepSchema.safeParse({ ...contact, phone: "appelez-moi" }).success).toBe(false);
  });

  it("rejette les robots qui remplissent le pot de miel", () => {
    expect(contactStepSchema.safeParse({ ...contact, website: "http://spam.example" }).success).toBe(false);
  });

  it("limite la taille des champs libres", () => {
    expect(contactStepSchema.safeParse({ ...contact, message: "a".repeat(3001) }).success).toBe(false);
  });
});

describe("validation du formulaire de contact", () => {
  const msg = { name: "Jean Martin", email: "jean@exemple.fr", subject: "question", message: "Bonjour, une question sur la maintenance." };

  it("accepte un message valide", () => {
    expect(contactSchema.safeParse(msg).success).toBe(true);
  });

  it("refuse un sujet inconnu, un message trop court ou le pot de miel rempli", () => {
    expect(contactSchema.safeParse({ ...msg, subject: "pub" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...msg, message: "Salut" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...msg, website: "x" }).success).toBe(false);
  });
});
