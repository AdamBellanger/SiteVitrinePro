import { Link, Section, Text } from "@react-email/components";
import { formatDateFr, type QuoteView } from "@/lib/quote/view";
import { formatEuro } from "@/lib/utils";
import { box, color, EmailLayout, heading, label, Lines, muted, text } from "./layout";

/** Notification envoyée à Adam pour chaque nouvelle demande de devis. */
export function QuoteAdminEmail({ quote }: { quote: QuoteView }) {
  const per = quote.billing === "monthly" ? " / mois" : "";
  const c = quote.client;
  return (
    <EmailLayout preview={`${c.name}${c.company ? ` (${c.company})` : ""} : ${quote.projectLabel}, ${formatEuro(quote.total)}${per}`}>
      <Text style={label}>Nouvelle demande · {quote.number}</Text>
      <Text style={heading}>
        {quote.projectLabel} pour {c.name}
      </Text>

      <Section style={box}>
        <Text style={label}>Contact</Text>
        <Text style={{ ...text, margin: 0 }}>
          <strong>{c.name}</strong>
          {c.company ? ` · ${c.company}` : ""}
          <br />
          <Link href={`mailto:${c.email}`} style={{ color: color.primary }}>
            {c.email}
          </Link>
          {c.phone ? (
            <>
              <br />
              <Link href={`tel:${c.phone.replace(/\s/g, "")}`} style={{ color: color.primary }}>
                {c.phone}
              </Link>
            </>
          ) : null}
        </Text>
      </Section>

      <Lines lines={quote.lines.map((l) => ({ label: l.label, amount: formatEuro(l.amount) }))} suffix={per} />
      <Text style={{ ...text, margin: "14px 0 4px" }}>
        Total : <strong>{formatEuro(quote.total)}{per}</strong> · fourchette annoncée {formatEuro(quote.min)} – {formatEuro(quote.max)}
        {per}
      </Text>
      <Text style={muted}>
        Démarrage souhaité : {quote.deadlineLabel}
        {quote.budgetLabel ? ` · Budget : ${quote.budgetLabel}` : ""} · Valable jusqu&apos;au {formatDateFr(quote.validUntil)}
      </Text>

      {quote.message ? (
        <Section style={box}>
          <Text style={label}>Message</Text>
          <Text style={{ ...text, margin: 0, whiteSpace: "pre-wrap" }}>{quote.message}</Text>
        </Section>
      ) : null}

      <Text style={{ ...muted, margin: 0 }}>Le devis PDF envoyé au client est joint. « Répondre » écrit directement au client.</Text>
    </EmailLayout>
  );
}
