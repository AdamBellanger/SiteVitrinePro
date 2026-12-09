import { Body, Container, Head, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import type { CSSProperties, ReactNode } from "react";
import { site } from "@/content/site";

/** Couleurs du site (les e-mails n'ont pas accès aux variables CSS) */
export const color = {
  paper: "#f8f6f1",
  ink: "#14171c",
  muted: "#535a64",
  primary: "#0f5b53",
  primarySoft: "#e2eeeb",
  line: "#e3ded4",
};

const font = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const serif = "Georgia, 'Times New Roman', serif";

export const text: CSSProperties = { fontSize: "15px", lineHeight: "24px", color: color.ink, margin: "0 0 16px" };
export const muted: CSSProperties = { ...text, color: color.muted, fontSize: "14px", lineHeight: "22px" };
export const heading: CSSProperties = { fontFamily: serif, fontSize: "24px", lineHeight: "30px", fontWeight: 500, color: color.ink, margin: "0 0 16px" };
export const label: CSSProperties = { fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: color.primary, margin: "0 0 8px" };
export const box: CSSProperties = { backgroundColor: color.paper, borderRadius: "10px", padding: "18px 20px", margin: "0 0 20px" };

export function EmailLayout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html lang="fr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: color.paper, fontFamily: font, margin: 0, padding: "24px 0" }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", padding: "0 12px" }}>
          <Section style={{ padding: "8px 4px 20px" }}>
            <Text style={{ margin: 0, fontFamily: serif, fontSize: "18px", color: color.ink }}>
              <span
                style={{
                  display: "inline-block",
                  width: "28px",
                  height: "28px",
                  lineHeight: "28px",
                  borderRadius: "7px",
                  backgroundColor: color.ink,
                  color: color.paper,
                  textAlign: "center",
                  fontSize: "13px",
                  marginRight: "10px",
                  verticalAlign: "middle",
                }}
              >
                ab
              </span>
              <span style={{ verticalAlign: "middle" }}>{site.name}</span>
            </Text>
          </Section>
          <Section style={{ backgroundColor: "#ffffff", borderRadius: "14px", border: `1px solid ${color.line}`, padding: "32px 28px" }}>
            {children}
          </Section>
          <Hr style={{ borderColor: color.line, margin: "24px 0 12px" }} />
          <Text style={{ ...muted, fontSize: "12px", lineHeight: "18px", textAlign: "center" }}>
            {site.name} · {site.role} · {site.legal.vatMention}
            <br />
            <Link href={site.url} style={{ color: color.muted }}>
              {site.url.replace(/^https?:\/\//, "")}
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

/** Tableau « libellé / montant » utilisé par les e-mails de devis */
export function Lines({ lines, suffix = "" }: { lines: { label: string; amount: string }[]; suffix?: string }) {
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ borderCollapse: "collapse" }}>
      <tbody>
        {lines.map((l, i) => (
          <tr key={i}>
            <td style={{ padding: "7px 0", borderBottom: `1px solid ${color.line}`, fontSize: "14px", color: color.ink }}>{l.label}</td>
            <td style={{ padding: "7px 0 7px 12px", borderBottom: `1px solid ${color.line}`, fontSize: "14px", color: color.ink, textAlign: "right", whiteSpace: "nowrap" }}>
              {l.amount}
              {suffix}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
