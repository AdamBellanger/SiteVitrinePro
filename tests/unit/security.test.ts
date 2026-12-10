import { describe, expect, it } from "vitest";
import { decrypt, encrypt, hashPassword, sign, verifyPassword } from "@/lib/admin/crypto";
import { base32Encode, generateRecoveryCodes, generateTotp, hashRecoveryCode, totpCounter, verifyTotp } from "@/lib/admin/totp";
import { acceptToken, parseAcceptToken } from "@/lib/quote/acceptance";

describe("mots de passe", () => {
  it("hache avec scrypt et un sel aléatoire, vérifie sans fuite", async () => {
    const a = await hashPassword("correct horse battery");
    const b = await hashPassword("correct horse battery");
    expect(a).toMatch(/^scrypt\$/);
    expect(a).not.toBe(b);
    expect(await verifyPassword("correct horse battery", a)).toBe(true);
    expect(await verifyPassword("correct horse batterY", a)).toBe(false);
    expect(await verifyPassword("x", "md5$abc")).toBe(false);
  });
});

describe("double authentification (TOTP)", () => {
  // Vecteur de la RFC 6238 (SHA-1) : secret ASCII « 12345678901234567890 », T = 59 s → 287082 (6 chiffres)
  const secret = base32Encode(Buffer.from("12345678901234567890"));

  it("respecte la RFC 6238", () => {
    expect(generateTotp(secret, 59_000)).toBe("287082");
  });

  it("tolère ±30 s de décalage, pas davantage", () => {
    const now = 1_800_000_000_000;
    expect(verifyTotp(secret, generateTotp(secret, now - 30_000), null, now)).not.toBeNull();
    expect(verifyTotp(secret, generateTotp(secret, now + 30_000), null, now)).not.toBeNull();
    expect(verifyTotp(secret, generateTotp(secret, now - 90_000), null, now)).toBeNull();
  });

  it("refuse de rejouer un code déjà utilisé", () => {
    const now = 1_800_000_000_000;
    const code = generateTotp(secret, now);
    const used = verifyTotp(secret, code, null, now);
    expect(used).toBe(totpCounter(now));
    expect(verifyTotp(secret, code, used, now)).toBeNull();
  });

  it("refuse les formats invalides", () => {
    expect(verifyTotp(secret, "12345", null)).toBeNull();
    expect(verifyTotp(secret, "abcdef", null)).toBeNull();
  });

  it("codes de secours : uniques, stockés sous forme d'empreinte, saisie tolérante", () => {
    const { codes, hashes } = generateRecoveryCodes();
    expect(new Set(codes).size).toBe(10);
    expect(hashes).not.toContain(codes[0]);
    expect(hashRecoveryCode(codes[0].toUpperCase().replace("-", " "))).toBe(hashes[0]);
  });
});

describe("chiffrement et signatures", () => {
  it("chiffre (AES-GCM) de façon non déterministe et détecte toute altération", () => {
    const a = encrypt("JBSWY3DPEHPK3PXP");
    expect(a).not.toBe(encrypt("JBSWY3DPEHPK3PXP"));
    expect(decrypt(a)).toBe("JBSWY3DPEHPK3PXP");
    const parts = a.split(".");
    parts[3] = (parts[3][0] === "A" ? "B" : "A") + parts[3].slice(1);
    const tampered = parts.join(".");
    expect(() => decrypt(tampered)).toThrow();
  });

  it("sépare les usages des signatures", () => {
    expect(sign("x", "a")).not.toBe(sign("x", "b"));
  });
});

describe("lien d'acceptation de devis", () => {
  const id = "cmabc123def456ghi789";

  it("accepte le lien signé de ce devis", () => {
    expect(parseAcceptToken(acceptToken(id))).toBe(id);
  });

  it("refuse un lien falsifié, recopié sur un autre devis ou mal formé", () => {
    const [, sig] = acceptToken(id).split(".");
    expect(parseAcceptToken(`cmzzz999zzz999zzz999.${sig}`)).toBeNull();
    expect(parseAcceptToken(`${id}.${sig.slice(0, -1)}x`)).toBeNull();
    expect(parseAcceptToken(`${id}.${sig}.extra`)).toBeNull();
    expect(parseAcceptToken(`../admin.${sig}`)).toBeNull();
    expect(parseAcceptToken("a".repeat(500))).toBeNull();
  });
});
