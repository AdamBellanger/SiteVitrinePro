import { Link, Section, Text } from "@react-email/components";
import { site } from "@/content/site";
import { firstName, formatDateFr, type QuoteView } from "@/lib/quote/view";
import { formatEuro } from "@/lib/utils";
import { box, color, EmailLayout, heading, label, Lines, muted, text } from "./layout";

/** E-mail envoyé au client juste après sa demande, avec le devis PDF en pièce jointe. */
export function QuoteClientEmail({ quote }: { quote: QuoteView }) {
  const per = quote.billing === "monthly" ? " / mois" : "";
  const range = `${formatEuro(quote.min)} – ${formatEuro(quote.max)}${per}`;
  return (
    <EmailLayout preview={`Votre devis ${quote.number} : ${quote.projectLabel}, ${range}`}>
      <Text style={heading}>Merci {firstName(quote.client.name)}, votre demande est bien reçue.</Text>
      <Text style={text}>
        Vous trouverez en pièce jointe votre devis estimatif <strong>n° {quote.number}</strong>, valable jusqu&apos;au{" "}
        {formatDateFr(quote.validUntil)}.
      </Text>

      <Section style={box}>
        <Text style={label}>Votre projet</Text>
        <Text style={{ ...text, fontWeight: 700, margin: "0 0 10px" }}>{quote.projectLabel}</Text>
        <Lines lines={quote.lines.map((l) => ({ label: l.label, amount: formatEuro(l.amount) }))} suffix={per} />
        <Text style={{ ...text, margin: "14px 0 0" }}>
          Fourchette estimée : <strong style={{ color: color.primary }}>{range}</strong>
        </Text>
      </Section>

      <Text style={label}>Et maintenant ?</Text>
      <Text style={text}>
        <strong>1.</strong> Je relis votre demande personnellement.
        <br />
        <strong>2.</strong> Je vous réponds {site.promises.responseTimeLong} avec un devis ferme, ou quelques questions si besoin.
        <br />
        <strong>3.</strong> Vous décidez, sans aucun engagement.
      </Text>
      <Text style={muted}>
        Une question ou une précision ? Répondez simplement à cet e-mail : c&apos;est moi qui le lis.
      </Text>
      <Text style={{ ...text, margin: 0 }}>
        À très vite,
        <br />
        <strong>{site.name}</strong>
        <br />
        <Link href={site.url} style={{ color: color.primary }}>
          {site.url.replace(/^https?:\/\//, "")}
        </Link>
      </Text>
    </EmailLayout>
  );
}
