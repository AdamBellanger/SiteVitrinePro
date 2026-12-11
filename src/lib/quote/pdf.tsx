import "server-only";
import path from "node:path";
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { pricingConfig } from "@/config/pricing.config";
import { site } from "@/content/site";
import { formatEuro } from "@/lib/utils";
import { formatDateFr, type QuoteView } from "./view";

const dateTime = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
const formatDateTime = (d: Date) => dateTime.format(d);

/*
 * Devis PDF (A4), généré côté serveur avec @react-pdf/renderer.
 * Mêmes polices et couleurs que le site. Les mentions légales viennent de src/content/site.ts :
 * tant qu'elles valent {{À COMPLÉTER}}, elles apparaissent telles quelles (à remplir avant la mise en ligne).
 */

const fontDir = path.join(process.cwd(), "public", "fonts", "pdf");
Font.register({ family: "Fraunces", src: path.join(fontDir, "fraunces-latin-500-normal.woff"), fontWeight: 500 });
Font.register({
  family: "Figtree",
  fonts: [
    { src: path.join(fontDir, "figtree-latin-400-normal.woff"), fontWeight: 400 },
    { src: path.join(fontDir, "figtree-latin-600-normal.woff"), fontWeight: 600 },
  ],
});
// Pas de césure automatique au milieu des mots
Font.registerHyphenationCallback((word) => [word]);

const c = {
  paper: "#f8f6f1",
  ink: "#14171c",
  muted: "#535a64",
  subtle: "#6a707a",
  primary: "#0f5b53",
  primarySoft: "#e2eeeb",
  line: "#e3ded4",
};

const s = StyleSheet.create({
  page: { fontFamily: "Figtree", fontSize: 9.5, color: c.ink, paddingTop: 36, paddingBottom: 56, paddingHorizontal: 48, lineHeight: 1.45 },
  row: { flexDirection: "row" },
  between: { flexDirection: "row", justifyContent: "space-between" },
  display: { fontFamily: "Fraunces", fontWeight: 500, lineHeight: 1.15 },
  small: { fontSize: 8.5, color: c.muted },
  label: { fontSize: 7.5, fontWeight: 600, color: c.primary, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 },
  bold: { fontWeight: 600 },
  logo: { width: 26, height: 26, borderRadius: 6, backgroundColor: c.ink, color: c.paper, fontFamily: "Fraunces", fontSize: 11, textAlign: "center", paddingTop: 5 },
  block: { flex: 1, padding: 12, borderRadius: 6, backgroundColor: c.paper },
  th: { fontSize: 7.5, fontWeight: 600, color: c.subtle, textTransform: "uppercase", letterSpacing: 0.8 },
  tr: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, borderBottomWidth: 0.75, borderBottomColor: c.line },
  amount: { width: 90, textAlign: "right" },
  totalBox: { marginTop: 10, marginLeft: "auto", width: 250 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  grand: { flexDirection: "row", justifyContent: "space-between", marginTop: 6, padding: 10, borderRadius: 6, backgroundColor: c.primary, color: "#ffffff" },
  note: { marginTop: 12, padding: 10, borderRadius: 6, backgroundColor: c.primarySoft, color: c.ink },
  // Ancré par le haut : « bottom » est mal calculé par react-pdf 4.9 (A4 = 842 pt de haut)
  footer: { position: "absolute", top: 800, left: 48, right: 48, fontSize: 7.5, color: c.subtle, borderTopWidth: 0.75, borderTopColor: c.line, paddingTop: 8 },
});

/** Montant au format français, sans espace fine (absente de Fraunces/Figtree). */
const eur = (n: number) => formatEuro(n);

function QuoteDocument({ quote }: { quote: QuoteView }) {
  const monthly = quote.billing === "monthly";
  const per = monthly ? " / mois" : "";
  const legal = site.legal;
  const balance = quote.total - quote.deposit;

  return (
    <Document
      title={`Devis ${quote.number}`}
      author={site.name}
      subject={`${quote.projectLabel} : devis estimatif`}
      creator={site.name}
      producer={site.name}
      language="fr-FR"
    >
      <Page size="A4" style={s.page}>
        {/* En-tête */}
        <View style={s.between}>
          <View>
            <View style={[s.row, { alignItems: "center", gap: 8 }]}>
              <Text style={s.logo}>ab</Text>
              <View>
                <Text style={[s.display, { fontSize: 13 }]}>{site.name}</Text>
                <Text style={s.small}>{site.role}</Text>
              </View>
            </View>
            <View style={{ marginTop: 10 }}>
              <Text style={s.small}>{legal.status}</Text>
              <Text style={s.small}>SIRET : {legal.siret}</Text>
              <Text style={s.small}>{legal.address}</Text>
              <Text style={s.small}>{site.contact.email}</Text>
            </View>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[s.display, { fontSize: 26, color: c.primary }]}>Devis</Text>
            <Text style={[s.bold, { fontSize: 11, marginTop: 4 }]}>{quote.number}</Text>
            <Text style={[s.small, { marginTop: 6 }]}>Date : {formatDateFr(quote.createdAt)}</Text>
            <Text style={s.small}>Valable jusqu&apos;au {formatDateFr(quote.validUntil)}</Text>
          </View>
        </View>

        {/* Parties */}
        <View style={[s.row, { gap: 12, marginTop: 16 }]}>
          <View style={s.block}>
            <Text style={s.label}>Client</Text>
            <Text style={s.bold}>{quote.client.name}</Text>
            {quote.client.company ? <Text>{quote.client.company}</Text> : null}
            <Text style={s.small}>{quote.client.email}</Text>
            {quote.client.phone ? <Text style={s.small}>{quote.client.phone}</Text> : null}
          </View>
          <View style={s.block}>
            <Text style={s.label}>Objet</Text>
            <Text style={s.bold}>{quote.projectLabel}</Text>
            <Text style={s.small}>Démarrage souhaité : {quote.deadlineLabel}</Text>
            <Text style={s.small}>
              {monthly ? quote.leadTime : `Réalisation : ${quote.leadTime}, une fois vos contenus réunis`}
            </Text>
            <Text style={s.small}>{monthly ? "Abonnement mensuel, sans durée minimale" : "Prestation au forfait"}</Text>
          </View>
        </View>

        {/* Détail */}
        <View style={{ marginTop: 16 }}>
          <View style={[s.between, { paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: c.ink }]}>
            <Text style={s.th}>Désignation</Text>
            <Text style={[s.th, s.amount]}>Montant</Text>
          </View>
          {quote.lines.map((line, i) => (
            <View key={i} style={s.tr} wrap={false}>
              <Text style={{ flex: 1, paddingRight: 12, color: line.kind === "base" ? c.ink : c.muted }}>
                {line.kind === "base" ? <Text style={s.bold}>{line.label}</Text> : line.label}
              </Text>
              <Text style={s.amount}>
                {line.kind === "base" ? "" : "+ "}
                {eur(line.amount)}
                {per}
              </Text>
            </View>
          ))}
        </View>

        {/* Totaux */}
        <View style={s.totalBox} wrap={false}>
          {quote.multiplier !== 1 && (
            <View style={s.totalRow}>
              <Text style={s.small}>Sous-total avant majoration</Text>
              <Text style={s.small}>{eur(quote.subtotal)}</Text>
            </View>
          )}
          <View style={s.grand}>
            <Text style={s.bold}>Total{monthly ? " mensuel" : ""}</Text>
            <Text style={[s.bold, { fontSize: 11 }]}>
              {eur(quote.total)}
              {per}
            </Text>
          </View>
          <Text style={[s.small, { marginTop: 4, textAlign: "right" }]}>{legal.vatMention}</Text>
          {!monthly && (
            <>
              <View style={[s.totalRow, { marginTop: 6 }]}>
                <Text>Acompte à la signature ({Math.round(pricingConfig.depositRate * 100)} %)</Text>
                <Text style={s.bold}>{eur(quote.deposit)}</Text>
              </View>
              <View style={s.totalRow}>
                <Text>Solde à la mise en ligne</Text>
                <Text style={s.bold}>{eur(balance)}</Text>
              </View>
            </>
          )}
        </View>

        {/* Nature du document */}
        <View style={s.note} wrap={false}>
          <Text style={[s.bold, { marginBottom: 3 }]}>Devis estimatif</Text>
          <Text>
            Établi automatiquement à partir de vos réponses au configurateur (fourchette indicative : {eur(quote.min)} à{" "}
            {eur(quote.max)}
            {per}). Je le relis et vous confirme le montant définitif, ou un ajustement argumenté, sous 48 h ouvrées. Ce devis est
            gratuit et ne vous engage qu&apos;une fois signé.
          </Text>
        </View>

        {/* Conditions et signature du client */}
        <View style={[s.row, { gap: 16, marginTop: 12 }]} wrap={false}>
          <View style={{ flex: 1.8 }}>
            <Text style={s.label}>Conditions</Text>
            {(monthly
              ? [
                  "Facturation mensuelle, résiliable à tout moment avec un mois de préavis.",
                  `Travaux hors abonnement : sur devis ou au tarif de ${eur(pricingConfig.hourlyRate)} de l'heure, toujours annoncés avant.`,
                ]
              : [
                  `Acompte de ${Math.round(pricingConfig.depositRate * 100)} % à la signature, solde à la mise en ligne.`,
                  `${pricingConfig.includedRevisions} séries de retouches incluses à chaque étape (maquette, version finale).`,
                  `Correction gratuite des anomalies pendant ${pricingConfig.warrantyDays} jours après la mise en ligne.`,
                  `Demandes hors devis : sur devis complémentaire ou au tarif de ${eur(pricingConfig.hourlyRate)} de l'heure, toujours annoncées avant.`,
                ]
            ).map((t) => (
              <View key={t} style={[s.row, { marginBottom: 2 }]}>
                <Text style={{ width: 10, color: c.primary }}>•</Text>
                <Text style={{ flex: 1 }}>{t}</Text>
              </View>
            ))}
            <Text style={[s.small, { marginTop: 4 }]}>
              {`Devis valable ${pricingConfig.quoteValidityDays} jours. Conditions générales de vente :`}
            </Text>
            {/* Adresse sur sa propre ligne : sinon react-pdf la coupe avec un tiret */}
            <Text style={s.small}>{`${site.url}/cgv`}</Text>
          </View>

          {quote.accepted ? (
            <View style={[s.block, { backgroundColor: "#ffffff", borderWidth: 1.5, borderColor: c.primary, minHeight: 88 }]}>
              <Text style={[s.label, { color: c.primary }]}>Bon pour accord · accepté en ligne</Text>
              <Text style={s.small}>
                {`Le ${formatDateTime(quote.accepted.at)}${quote.accepted.name ? ` par ${quote.accepted.name}` : ""}, après lecture du devis et acceptation des conditions générales de vente.`}
              </Text>
            </View>
          ) : (
            <View style={[s.block, { backgroundColor: "#ffffff", borderWidth: 0.75, borderColor: c.line, minHeight: 88 }]}>
              <Text style={s.label}>Bon pour accord</Text>
              <Text style={s.small}>{"Date, signature et mention manuscrite «\u00a0Bon pour accord\u00a0», ou acceptation en ligne"}</Text>
            </View>
          )}
        </View>

        {/* Pied de page */}
        <View style={[s.between, s.footer]} fixed>
          <Text>
            {legal.owner} · {legal.status} · SIRET {legal.siret} · {legal.vatMention}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `${quote.number} · ${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function renderQuotePdf(quote: QuoteView): Promise<Buffer> {
  return renderToBuffer(<QuoteDocument quote={quote} />);
}

export function quotePdfFilename(quote: Pick<QuoteView, "number">) {
  return `Devis-${quote.number}-${site.name.replace(/\s+/g, "-")}.pdf`;
}
