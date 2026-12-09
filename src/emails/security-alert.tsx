import { Link, Section, Text } from "@react-email/components";
import { site } from "@/content/site";
import { box, color, EmailLayout, heading, label, muted, text } from "./layout";

type Props = { title: string; intro: string; when: string; ip: string; device: string; unexpected: string };

/** Alerte envoyée à Adam pour chaque évènement sensible de l'espace admin. */
export function SecurityAlertEmail({ title, intro, when, ip, device, unexpected }: Props) {
  return (
    <EmailLayout preview={`${title} · ${when}`}>
      <Text style={label}>Sécurité · espace admin</Text>
      <Text style={heading}>{title}</Text>
      <Text style={text}>{intro}</Text>
      <Section style={box}>
        <Text style={{ ...text, margin: 0 }}>
          <strong>Quand :</strong> {when}
          <br />
          <strong>Adresse IP :</strong> {ip}
          <br />
          <strong>Navigateur :</strong> {device}
        </Text>
      </Section>
      <Text style={muted}>
        {unexpected}{" "}
        <Link href={`${site.url}/admin/securite`} style={{ color: color.primary }}>
          Ouvrir la page Sécurité
        </Link>
      </Text>
    </EmailLayout>
  );
}
