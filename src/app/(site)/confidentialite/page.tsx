import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { Fill } from "@/components/ui/todo";
import { site } from "@/content/site";

export const metadata: Metadata = pageMetadata({
  title: "Politique de confidentialité",
  description:
    "Quelles données sont collectées, pourquoi, combien de temps, et comment exercer vos droits (RGPD).",
  path: "/confidentialite",
});

const { legal, contact } = site;

/**
 * Prestataire d'envoi des e-mails (variables SMTP_* du fichier .env).
 * Par défaut Gmail ; à modifier si vous changez de serveur SMTP.
 */
const emailProvider = "Google Ireland Limited, service Gmail (Irlande, Union européenne)";

const sections: LegalSection[] = [
  {
    id: "essentiel",
    title: "L'essentiel",
    content: (
      <ul>
        <li>Je collecte uniquement les informations nécessaires pour répondre à votre demande.</li>
        <li>Vos données ne sont jamais vendues, louées ni utilisées pour de la publicité.</li>
        <li>Ce site n&apos;utilise aucun cookie publicitaire ni de pistage : pas de bandeau cookies à accepter.</li>
        <li>Vous pouvez à tout moment consulter, corriger ou supprimer vos données en m&apos;écrivant.</li>
      </ul>
    ),
  },
  {
    id: "responsable",
    title: "Responsable du traitement",
    content: (
      <p>
        <strong>{legal.owner}</strong>, {legal.status.toLowerCase()}, <Fill value={legal.address} />. Contact :{" "}
        <a href={`mailto:${contact.email}`}>{contact.email}</a>.
      </p>
    ),
  },
  {
    id: "donnees",
    title: "Données collectées",
    content: (
      <>
        <h3>Demande de devis</h3>
        <p>
          Nom, adresse e-mail, téléphone (facultatif), nom de l&apos;entreprise ou de l&apos;association, description du
          projet (type de site, fonctionnalités, délai, budget indicatif) et votre message.
        </p>
        <h3>Formulaire de contact</h3>
        <p>Nom, adresse e-mail, sujet et message.</p>
        <h3>Nos échanges par e-mail</h3>
        <p>
          Les e-mails que nous échangeons au sujet de votre demande ou de votre projet (y compris les pièces jointes que vous
          m&apos;envoyez) sont rattachés à votre demande dans mon outil de suivi. Ils sont conservés et supprimés avec elle.
          Si vous acceptez un devis en ligne, la date, le nom saisi et l&apos;adresse IP sont conservés comme preuve de
          l&apos;acceptation.
        </p>
        <h3>Données techniques</h3>
        <p>
          Votre adresse IP est utilisée de façon temporaire, en mémoire, pour protéger les formulaires contre les envois
          abusifs. Le serveur conserve par ailleurs des journaux techniques (date, page demandée, adresse IP) pour une
          durée limitée, à des fins de sécurité. Les tentatives de connexion à l&apos;espace d&apos;administration (date,
          adresse IP, navigateur) sont journalisées pour détecter les intrusions.
        </p>
      </>
    ),
  },
  {
    id: "finalites",
    title: "Pourquoi ces données, et sur quelle base",
    content: (
      <table>
        <thead>
          <tr>
            <th scope="col">Finalité</th>
            <th scope="col">Base légale (RGPD)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Établir et vous envoyer un devis, vous recontacter</td>
            <td>Mesures précontractuelles prises à votre demande (art. 6.1.b)</td>
          </tr>
          <tr>
            <td>Répondre à vos messages</td>
            <td>Intérêt légitime à répondre aux demandes reçues (art. 6.1.f)</td>
          </tr>
          <tr>
            <td>Exécuter le contrat, facturer, tenir la comptabilité</td>
            <td>Exécution du contrat et obligations légales (art. 6.1.b et 6.1.c)</td>
          </tr>
          <tr>
            <td>Sécuriser le site, bloquer le spam</td>
            <td>Intérêt légitime (art. 6.1.f)</td>
          </tr>
        </tbody>
      </table>
    ),
  },
  {
    id: "destinataires",
    title: "Qui a accès à vos données",
    content: (
      <>
        <p>
          Vos données sont destinées uniquement à {legal.owner}. Elles transitent par des prestataires techniques,
          qui agissent sur mes instructions :
        </p>
        <ul>
          <li>
            <strong>Hébergement</strong> : {legal.host.name} (Allemagne, Union européenne).
          </li>
          <li>
            <strong>Envoi des e-mails</strong> : {emailProvider}. Les messages peuvent être traités par Google LLC
            (États-Unis), dans le cadre du Data Privacy Framework UE–États-Unis.
          </li>
        </ul>
        <p>
          Si un prestataire est situé hors de l&apos;Union européenne, le transfert est encadré par une décision
          d&apos;adéquation de la Commission européenne ou par des clauses contractuelles types.
        </p>
      </>
    ),
  },
  {
    id: "duree",
    title: "Combien de temps",
    content: (
      <ul>
        <li>
          <strong>Demande sans suite</strong> : 3 ans à compter de notre dernier échange, puis suppression.
        </li>
        <li>
          <strong>Client</strong> : pendant la relation commerciale, puis 5 ans (délai de prescription).
        </li>
        <li>
          <strong>Factures et pièces comptables</strong> : 10 ans, comme l&apos;exige la loi.
        </li>
        <li>
          <strong>Journaux techniques</strong> : 30 jours au plus.
        </li>
        <li>
          <strong>Journal des connexions à l&apos;administration</strong> : 1 an (durée recommandée par la CNIL pour les
          journaux de sécurité).
        </li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "Cookies et stockage local",
    content: (
      <>
        <p>
          Ce site <strong>ne dépose aucun cookie publicitaire, de réseau social ou de mesure d&apos;audience</strong>.
          C&apos;est pourquoi aucun bandeau ne vous demande votre consentement.
        </p>
        <ul>
          <li>
            <strong>Brouillon du devis</strong> : vos réponses au configurateur sont enregistrées dans votre propre
            navigateur (stockage local) pour que vous puissiez reprendre plus tard. Elles ne me sont transmises que
            lorsque vous envoyez votre demande, et vous pouvez les effacer à tout moment.
          </li>
          <li>
            <strong>Espace d&apos;administration</strong> : un cookie de session strictement nécessaire, réservé à
            l&apos;éditeur du site.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "securite",
    title: "Sécurité",
    content: (
      <p>
        Les échanges avec le site sont chiffrés (HTTPS). L&apos;accès aux demandes est protégé par mot de passe et réservé à{" "}
        {legal.owner}. Les données sont sauvegardées régulièrement.
      </p>
    ),
  },
  {
    id: "droits",
    title: "Vos droits",
    content: (
      <>
        <p>
          Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation, d&apos;opposition et de
          portabilité de vos données, ainsi que du droit de définir des directives sur leur sort après votre décès.
        </p>
        <p>
          Pour les exercer, écrivez à <a href={`mailto:${contact.email}`}>{contact.email}</a>. Je vous réponds dans un
          délai d&apos;un mois maximum.
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL : 3 place
          de Fontenoy, TSA 80715, 75334 Paris Cedex 07, ou en ligne sur{" "}
          <a href="https://www.cnil.fr" rel="noopener noreferrer" target="_blank">
            cnil.fr
          </a>
          .
        </p>
      </>
    ),
  },
];

export default function ConfidentialitePage() {
  return (
    <LegalPage
      crumb="Confidentialité"
      title="Politique de confidentialité"
      intro="Ce que je fais de vos données, expliqué simplement. En résumé : le strict nécessaire pour vous répondre, rien de plus."
      sections={sections}
    />
  );
}
