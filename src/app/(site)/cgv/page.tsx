import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { Fill } from "@/components/ui/todo";
import { pricingConfig as p } from "@/config/pricing.config";
import { site } from "@/content/site";
import { formatEuro } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Conditions générales de vente",
  description:
    "Conditions générales de vente des prestations de création de sites internet, d'applications web et de maintenance.",
  path: "/cgv",
});

const { legal, contact } = site;
const deposit = Math.round(p.depositRate * 100);

const sections: LegalSection[] = [
  {
    id: "objet",
    title: "Objet et champ d'application",
    content: (
      <>
        <p>
          Les présentes conditions générales de vente (CGV) s&apos;appliquent à toutes les prestations réalisées par{" "}
          <strong>{legal.owner}</strong>, {legal.status.toLowerCase()}, SIRET <Fill value={legal.siret} />, dont
          l&apos;adresse est <Fill value={legal.address} /> (ci-après « le Prestataire »), pour le compte de ses clients,
          professionnels ou particuliers (ci-après « le Client »).
        </p>
        <p>
          Les prestations concernées sont : la création de sites internet (vitrine, boutique en ligne), le développement
          d&apos;applications web, la refonte de sites existants, ainsi que la maintenance et l&apos;hébergement.
        </p>
        <p>
          Toute commande implique l&apos;acceptation sans réserve des présentes CGV, qui prévalent sur tout autre document du
          Client, sauf accord écrit contraire du Prestataire.
        </p>
      </>
    ),
  },
  {
    id: "devis",
    title: "Devis et commande",
    content: (
      <>
        <p>
          L&apos;estimation obtenue avec le configurateur en ligne est <strong>indicative et non contractuelle</strong>.
          Elle est suivie d&apos;un devis détaillé, gratuit, valable {p.quoteValidityDays} jours à compter de sa date
          d&apos;émission.
        </p>
        <p>
          La commande devient ferme et définitive à réception par le Prestataire du devis accepté par le Client{" "}
          <strong>et</strong> du versement de l&apos;acompte prévu à l&apos;article « Modalités de paiement ». Le devis peut
          être accepté soit en le retournant daté et signé avec la mention « Bon pour accord », soit en ligne via le lien
          sécurisé transmis par e-mail : après affichage du récapitulatif, le Client saisit son nom, coche la case
          d&apos;acceptation des présentes CGV et confirme. Cette acceptation vaut signature ; sa date, le nom saisi et
          l&apos;adresse IP sont conservés comme preuve, et une confirmation est adressée au Client par e-mail.
        </p>
      </>
    ),
  },
  {
    id: "prix",
    title: "Prix",
    content: (
      <>
        <p>
          Les prix sont exprimés en euros. {legal.vatMention} : les montants indiqués sont des montants nets, aucune TVA
          n&apos;est ajoutée.
        </p>
        <p>
          Les prix du devis sont fermes pendant sa durée de validité. Sauf mention contraire dans le devis, ils
          n&apos;incluent pas les frais de services tiers : nom de domaine, hébergement (hors formule maintenance),
          licences payantes, commissions des prestataires de paiement.
        </p>
      </>
    ),
  },
  {
    id: "paiement",
    title: "Modalités de paiement",
    content: (
      <>
        <ul>
          <li>
            <strong>Acompte de {deposit} %</strong> du montant total à la commande.
          </li>
          <li>
            <strong>Solde</strong> à la livraison, c&apos;est-à-dire à la mise en ligne. Pour les projets importants, un
            échéancier peut être prévu au devis (par exemple 30 / 40 / 30 %).
          </li>
          <li>
            <strong>Maintenance et hébergement</strong> : facturés mensuellement, à terme à échoir.
          </li>
        </ul>
        <p>
          Les paiements s&apos;effectuent par virement bancaire. Les factures sont payables à réception, et au plus tard
          sous 15 jours. Aucun escompte n&apos;est accordé pour paiement anticipé.
        </p>
      </>
    ),
  },
  {
    id: "retard",
    title: "Retard de paiement",
    content: (
      <>
        <p>
          <strong>Client professionnel</strong> : tout retard entraîne de plein droit, sans rappel préalable, des
          pénalités au taux appliqué par la Banque centrale européenne à son opération de refinancement la plus récente,
          majoré de 10 points, ainsi qu&apos;une indemnité forfaitaire pour frais de recouvrement de 40 € (articles L441-10
          et D441-5 du Code de commerce).
        </p>
        <p>
          <strong>Client particulier</strong> : les sommes dues portent intérêt au taux légal à compter de la mise en
          demeure.
        </p>
        <p>
          En cas de retard de paiement, le Prestataire peut suspendre les travaux en cours et reporter la mise en ligne
          jusqu&apos;au règlement complet, après en avoir informé le Client.
        </p>
      </>
    ),
  },
  {
    id: "deroulement",
    title: "Déroulement et délais",
    content: (
      <>
        <p>
          Les délais indiqués au devis courent à compter de la réception de l&apos;acompte <strong>et</strong> des
          contenus nécessaires (textes, images, logo, accès). Ils sont donnés de bonne foi ; un dépassement raisonnable ne
          peut donner lieu à pénalité ni à annulation de la commande.
        </p>
        <p>
          Tout retard du Client dans la fourniture des contenus ou dans ses validations décale d&apos;autant le planning.
          Si le Client ne donne pas suite aux relances du Prestataire pendant plus de 30 jours, le Prestataire peut
          facturer les travaux déjà réalisés.
        </p>
      </>
    ),
  },
  {
    id: "obligations-client",
    title: "Obligations du Client",
    content: (
      <>
        <p>Le Client s&apos;engage à :</p>
        <ul>
          <li>fournir des contenus exacts, à jour et dont il détient les droits d&apos;utilisation ;</li>
          <li>répondre aux demandes de validation dans un délai raisonnable ;</li>
          <li>désigner un interlocuteur unique pour le suivi du projet.</li>
        </ul>
        <p>
          Le Client garantit le Prestataire contre toute réclamation de tiers liée aux contenus qu&apos;il a fournis
          (textes, images, marques).
        </p>
      </>
    ),
  },
  {
    id: "modifications",
    title: "Retouches et modifications",
    content: (
      <>
        <p>
          Le devis inclut <strong>{p.includedRevisions} séries de retouches</strong> à chaque étape de validation
          (maquette, puis version finale). Une série regroupe l&apos;ensemble des demandes transmises en une seule fois.
        </p>
        <p>
          Les retouches supplémentaires, ainsi que toute demande non prévue au devis, font l&apos;objet d&apos;un devis
          complémentaire ou sont facturées au tarif horaire de {formatEuro(p.hourlyRate)}, toujours après accord écrit du
          Client.
        </p>
      </>
    ),
  },
  {
    id: "livraison",
    title: "Recette et livraison",
    content: (
      <>
        <p>
          Avant la mise en ligne, le Prestataire met à disposition du Client une version de démonstration. Le Client
          dispose de <strong>8 jours</strong> pour la vérifier et signaler par écrit d&apos;éventuelles anomalies par
          rapport au devis. Sans retour dans ce délai, ou en cas d&apos;utilisation du site en production, la prestation
          est réputée acceptée.
        </p>
        <p>La mise en ligne vaut livraison.</p>
      </>
    ),
  },
  {
    id: "garantie",
    title: "Garantie",
    content: (
      <>
        <p>
          Le Prestataire corrige gratuitement les anomalies (fonctionnement non conforme au devis) signalées dans les{" "}
          <strong>{p.warrantyDays} jours</strong> suivant la mise en ligne.
        </p>
        <p>
          Sont exclus : les modifications réalisées par le Client ou un tiers, les évolutions de services externes
          (navigateurs, outils tiers, prestataires de paiement), et les demandes de nouvelles fonctionnalités.
        </p>
        <p>
          Cette garantie s&apos;ajoute aux garanties légales dont bénéficient les clients particuliers, notamment la
          garantie légale de conformité prévue par le Code de la consommation.
        </p>
      </>
    ),
  },
  {
    id: "propriete",
    title: "Propriété intellectuelle",
    content: (
      <>
        <p>
          Après <strong>paiement intégral</strong> du prix, le Prestataire cède au Client les droits patrimoniaux sur les
          créations réalisées spécifiquement pour lui (maquettes, éléments graphiques, code développé pour le projet) :
          droits de reproduction, de représentation et d&apos;adaptation, pour le monde entier et pour toute la durée des
          droits. Jusqu&apos;au paiement complet, ces créations restent la propriété du Prestataire.
        </p>
        <p>
          Les composants libres (open source) restent soumis à leur licence d&apos;origine. Les outils et briques
          génériques appartenant au Prestataire restent sa propriété ; le Client en reçoit un droit d&apos;utilisation
          illimité pour son projet.
        </p>
        <p>
          Le nom de domaine est enregistré au nom du Client. Le Client reçoit l&apos;ensemble des accès et le code source à
          la livraison.
        </p>
        <p>
          Sauf refus écrit du Client, le Prestataire peut mentionner la réalisation dans ses références (site, portfolio).
        </p>
      </>
    ),
  },
  {
    id: "maintenance",
    title: "Maintenance et hébergement",
    content: (
      <>
        <p>
          Les formules de maintenance et d&apos;hébergement sont souscrites <strong>sans durée minimale</strong>. Chaque
          partie peut y mettre fin à tout moment par e-mail, avec un préavis d&apos;un mois.
        </p>
        <p>
          Le Prestataire met en œuvre les moyens raisonnables pour assurer la disponibilité, la sécurité et la
          sauvegarde des sites hébergés, sans pouvoir garantir une disponibilité totale et ininterrompue. À la fin du
          contrat, le Prestataire remet au Client les fichiers et données de son site.
        </p>
      </>
    ),
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    content: (
      <>
        <p>
          Le Prestataire est tenu d&apos;une obligation de moyens. Il ne peut être tenu responsable des contenus fournis par
          le Client, ni des interruptions ou dysfonctionnements de services tiers (hébergeurs de nom de domaine,
          prestataires de paiement, plateformes externes).
        </p>
        <p>
          À l&apos;égard des clients professionnels, la responsabilité du Prestataire est limitée aux dommages directs et
          plafonnée au montant effectivement payé pour la prestation concernée.
        </p>
      </>
    ),
  },
  {
    id: "retractation",
    title: "Droit de rétractation",
    content: (
      <>
        <p>
          Le Client particulier qui conclut un contrat à distance ou hors établissement dispose d&apos;un délai de{" "}
          <strong>14 jours</strong> à compter de la conclusion du contrat pour se rétracter, sans avoir à se justifier
          (article L221-18 du Code de la consommation). Ce droit bénéficie également au professionnel employant cinq
          salariés au plus, lorsque l&apos;objet du contrat n&apos;entre pas dans le champ de son activité principale
          (article L221-3).
        </p>
        <p>
          Pour l&apos;exercer, il suffit d&apos;adresser une déclaration claire par e-mail à{" "}
          <a href={`mailto:${contact.email}`}>{contact.email}</a>. Les sommes versées sont remboursées sous 14 jours.
        </p>
        <p>
          Si le Client demande expressément que la prestation commence avant la fin de ce délai, il reste redevable d&apos;un
          montant proportionnel au travail effectué jusqu&apos;à la rétractation (article L221-25). Le droit de rétractation
          ne peut plus être exercé si la prestation a été pleinement exécutée avant la fin du délai, avec l&apos;accord
          préalable exprès du Client (article L221-28).
        </p>
      </>
    ),
  },
  {
    id: "force-majeure",
    title: "Force majeure",
    content: (
      <p>
        Aucune des parties ne peut être tenue responsable d&apos;un manquement causé par un cas de force majeure au sens de
        l&apos;article 1218 du Code civil. Les obligations sont suspendues pendant sa durée ; au-delà de deux mois, chaque
        partie peut résilier le contrat, les travaux réalisés restant dus.
      </p>
    ),
  },
  {
    id: "donnees",
    title: "Données personnelles",
    content: (
      <p>
        Les données du Client sont traitées conformément à la{" "}
        <Link href="/confidentialite">politique de confidentialité</Link>. Lorsque le Prestataire héberge un site
        collectant des données des visiteurs du Client, il agit en qualité de sous-traitant au sens du RGPD ; les
        obligations correspondantes peuvent être précisées dans une annexe au devis.
      </p>
    ),
  },
  {
    id: "mediation",
    title: "Médiation de la consommation",
    content: (
      <>
        <p>
          En cas de litige, le Client est invité à contacter d&apos;abord le Prestataire par e-mail pour rechercher une
          solution amiable.
        </p>
        <p>
          À défaut d&apos;accord, le Client particulier peut recourir gratuitement au médiateur de la consommation suivant
          (articles L611-1 et suivants du Code de la consommation) :
        </p>
        <p>
          <strong>
            <Fill value={legal.mediator.name} />
          </strong>
          <br />
          <Fill value={legal.mediator.address} />
          <br />
          <Fill value={legal.mediator.website} />
        </p>
      </>
    ),
  },
  {
    id: "droit",
    title: "Droit applicable et litiges",
    content: (
      <p>
        Les présentes CGV sont soumises au droit français. À défaut de solution amiable, tout litige avec un client
        professionnel relève des tribunaux du ressort du siège du Prestataire ({site.location.city}). Le client
        particulier peut saisir, à son choix, la juridiction du lieu où il demeurait au moment de la conclusion du
        contrat ou celle du lieu du fait dommageable.
      </p>
    ),
  },
];

export default function CgvPage() {
  return (
    <LegalPage
      crumb="CGV"
      title="Conditions générales de vente"
      intro="Les règles du jeu, écrites clairement : devis, paiement, délais, propriété de votre site et vos droits."
      sections={sections}
    />
  );
}
