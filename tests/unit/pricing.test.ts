import { describe, expect, it } from "vitest";
import { pricingConfig, type ProjectTypeId } from "@/config/pricing.config";
import { computeEstimate, featuresFor, includedFeaturesFor } from "@/lib/pricing/engine";

/* Les attentes sont calculées depuis pricing.config.ts : changer un prix ne casse pas les tests. */
const type = (id: ProjectTypeId) => pricingConfig.projectTypes.find((t) => t.id === id)!;
const feature = (id: string) => pricingConfig.features.find((f) => f.id === id)!;

describe("moteur de prix", () => {
  it("un site vitrine sans option coûte le prix de base", () => {
    const e = computeEstimate({ projectType: "vitrine", features: [], deadline: "flexible" });
    expect(e.total).toBe(type("vitrine").base);
    expect(e.lines).toEqual([{ kind: "base", label: type("vitrine").label, amount: type("vitrine").base }]);
    expect(e.deposit).toBe(Math.round(e.total * pricingConfig.depositRate));
  });

  it("additionne les options applicables", () => {
    const e = computeEstimate({ projectType: "vitrine", features: ["blog", "booking"], deadline: "flexible" });
    expect(e.total).toBe(type("vitrine").base + feature("blog").price + feature("booking").price);
  });

  it("ignore les options inconnues ou non applicables au type de projet", () => {
    const notForEcommerce = pricingConfig.features.find((f) => !f.appliesTo.includes("ecommerce"))!;
    const e = computeEstimate({ projectType: "ecommerce", features: [notForEcommerce.id, "inexistante"], deadline: "flexible" });
    expect(e.total).toBe(type("ecommerce").base);
  });

  it("n'affiche pas comme options celles déjà incluses", () => {
    for (const t of pricingConfig.projectTypes) {
      const included = new Set(includedFeaturesFor(t.id).map((f) => f.id));
      for (const f of featuresFor(t.id)) expect(included.has(f.id)).toBe(false);
    }
  });

  it("applique la majoration d'urgence et l'affiche sur une ligne dédiée", () => {
    const urgent = pricingConfig.deadlines.find((d) => d.multiplier > 1)!;
    const e = computeEstimate({ projectType: "vitrine", features: [], deadline: urgent.id });
    expect(e.total).toBe(Math.round(type("vitrine").base * urgent.multiplier));
    const line = e.lines.find((l) => l.kind === "deadline")!;
    expect(line.amount).toBe(e.total - e.subtotal);
    expect(e.lines.reduce((s, l) => s + l.amount, 0)).toBe(e.total);
  });

  it("ne majore jamais un abonnement mensuel, sans acompte", () => {
    const urgent = pricingConfig.deadlines.find((d) => d.multiplier > 1)!;
    const e = computeEstimate({ projectType: "maintenance", features: [], deadline: urgent.id });
    expect(e.billing).toBe("monthly");
    expect(e.multiplier).toBe(1);
    expect(e.deposit).toBe(0);
  });

  it("compte le contenu à fournir seulement pour les projets concernés", () => {
    const paid = Object.fromEntries(
      (Object.keys(pricingConfig.content) as (keyof typeof pricingConfig.content)[]).map((k) => [
        k,
        [...pricingConfig.content[k]].sort((a, b) => b.price - a.price)[0].id,
      ]),
    );
    const withContent = computeEstimate({ projectType: "vitrine", features: [], content: paid, deadline: "flexible" });
    expect(withContent.lines.some((l) => l.kind === "content")).toBe(pricingConfig.contentStepFor.includes("vitrine"));
    const maintenance = computeEstimate({ projectType: "maintenance", features: [], content: paid });
    expect(maintenance.lines.some((l) => l.kind === "content")).toBe(false);
  });

  it("donne une fourchette honnête qui encadre le total, jamais sous le prix de base", () => {
    for (const t of pricingConfig.projectTypes) {
      for (const d of pricingConfig.deadlines) {
        const e = computeEstimate({ projectType: t.id, features: featuresFor(t.id).map((f) => f.id), deadline: d.id });
        expect(e.min).toBeGreaterThanOrEqual(t.base);
        expect(e.min).toBeLessThanOrEqual(e.total);
        expect(e.max).toBeGreaterThanOrEqual(e.total);
        expect(e.max).toBeGreaterThan(e.min);
      }
    }
  });

  it("refuse un type de projet inconnu", () => {
    expect(() => computeEstimate({ projectType: "fusee" as ProjectTypeId, features: [] })).toThrow();
  });
});
