import { Link, Section, Text } from "@react-email/components";
import { box, color, EmailLayout, heading, label, muted, text } from "./layout";

type Props = { name: string; email: string; subjectLabel: string; message: string };

/** Notification envoyée à Adam pour chaque message du formulaire de contact. */
export function ContactAdminEmail({ name, email, subjectLabel, message }: Props) {
  return (
    <EmailLayout preview={`${name} : ${message.slice(0, 90)}`}>
      <Text style={label}>Nouveau message · {subjectLabel}</Text>
      <Text style={heading}>{name} vous a écrit</Text>
      <Section style={box}>
        <Text style={{ ...text, margin: 0, whiteSpace: "pre-wrap" }}>{message}</Text>
      </Section>
      <Text style={muted}>
        <Link href={`mailto:${email}`} style={{ color: color.primary }}>
          {email}
        </Link>{" "}
        · « Répondre » écrit directement à cette personne.
      </Text>
    </EmailLayout>
  );
}
