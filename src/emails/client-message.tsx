import { Button, Link, Section, Text } from "@react-email/components";
import { site } from "@/content/site";
import { color, EmailLayout, muted, text } from "./layout";

type Props = {
  body: string;
  /** Bouton d'action (ex. « Consulter et accepter le devis ») */
  cta?: { label: string; url: string; note?: string } | null;
  /** Avancement du projet en % (point d'avancement) */
  progress?: number | null;
  attachmentNote?: string | null;
};

/**
 * E-mail écrit par Adam depuis l'admin. Le texte est affiché tel quel (échappé par React),
 * paragraphe par paragraphe ; la signature est ajoutée automatiquement.
 */
export function ClientMessageEmail({ body, cta, progress, attachmentNote }: Props) {
  const paragraphs = body.trim().split(/\n{2,}/);
  return (
    <EmailLayout preview={body.replace(/\s+/g, " ").slice(0, 110)}>
      {progress != null && (
        <Section style={{ margin: "0 0 24px" }}>
          <Text style={{ ...muted, margin: "0 0 8px" }}>
            Avancement du projet : <strong style={{ color: color.ink }}>{progress} %</strong>
          </Text>
          <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <td style={{ width: `${progress}%`, height: "10px", backgroundColor: color.primary, borderRadius: "5px 0 0 5px" }} />
                <td style={{ width: `${100 - progress}%`, height: "10px", backgroundColor: color.primarySoft, borderRadius: "0 5px 5px 0" }} />
              </tr>
            </tbody>
          </table>
        </Section>
      )}

      {paragraphs.map((p, i) => (
        <Text key={i} style={{ ...text, whiteSpace: "pre-wrap" }}>
          {p}
        </Text>
      ))}

      {cta && (
        <Section style={{ margin: "8px 0 24px" }}>
          <Button
            href={cta.url}
            style={{
              backgroundColor: color.primary,
              color: "#ffffff",
              borderRadius: "999px",
              padding: "13px 24px",
              fontSize: "15px",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            {cta.label}
          </Button>
          {cta.note && <Text style={{ ...muted, fontSize: "13px", margin: "10px 0 0" }}>{cta.note}</Text>}
        </Section>
      )}

      {attachmentNote && <Text style={{ ...muted, fontSize: "13px" }}>Pièce jointe : {attachmentNote}</Text>}

      <Text style={{ ...text, margin: "24px 0 0" }}>
        <strong>{site.name}</strong>
        <br />
        <span style={{ color: color.muted }}>{site.role}</span>
        <br />
        <Link href={site.url} style={{ color: color.primary }}>
          {site.url.replace(/^https?:\/\//, "")}
        </Link>
        {site.contact.phone && (
          <>
            {" · "}
            <span style={{ color: color.muted }}>{site.contact.phone}</span>
          </>
        )}
      </Text>
    </EmailLayout>
  );
}
