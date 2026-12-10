import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { Fill } from "@/components/ui/todo";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Mentions légales",
  description:
    "Mentions légales du site : éditeur, hébergeur, propriété intellectuelle.",
  path: "/mentions-legales",
});

const { legal, contact } = site;

const sections: LegalSection[] = [
  {
    id: "editeur",
    title: "Éditeur du site",
    content: (
      <>
        <p>
          Le présent site est édité par <strong>{legal.owner}</strong>, {legal.status.toLowerCase()}.
        </p>
        <ul>
          <li>
            Adresse : <Fill value={legal.address} />
          </li>
          <li>
            SIRET : <Fill value={legal.siret} />
          </li>
          <li>{legal.registry}</li>
          <li>{legal.vatMention}</li>
          <li>
            E-mail : <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </li>
          {contact.phone && <li>Téléphone : {contact.phone}</li>}
        </ul>
      </>
    ),
  },
  {
    id: "publication",
    title: "Directeur de la publication",
    content: (
      <p>
        {legal.owner}, en sa qualité d&apos;entrepreneur individuel. Contact :{" "}
        <a href={`mailto:${contact.email}`}>{contact.email}</a>.
      </p>
    ),
  },
  {
    id: "hebergement",
    title: "Hébergement",
    content: (
      <>
        <p>Le site est hébergé par :</p>
        <p>
          <strong>{legal.host.name}</strong>
          <br />
          {legal.host.address}
          <br />
          Téléphone : {legal.host.phone}
          <br />
          <a href={legal.host.website} rel="noopener noreferrer" target="_blank">
            {legal.host.website.replace("https://", "")}
          </a>
        </p>
        <p>Les données sont stockées sur des serveurs situés dans l&apos;Union européenne.</p>
      </>
    ),
  },
  ...(legal.insurance
    ? [
        {
          id: "assurance",
          title: "Assurance professionnelle",
          content: (
            <p>
              Responsabilité civile professionnelle souscrite auprès de <Fill value={legal.insurance.insurer} />, contrat
              n° <Fill value={legal.insurance.contract} />, couverture géographique : {legal.insurance.coverage}.
            </p>
          ),
        },
      ]
    : []),
  {
    id: "propriete",
    title: "Propriété intellectuelle",
    content: (
      <>
        <p>
          L&apos;ensemble des contenus de ce site (textes, mise en page, éléments graphiques, logo, code) est la propriété
          de {legal.owner}, sauf mention contraire. Toute reproduction, représentation ou adaptation, totale ou
          partielle, sans autorisation écrite préalable est interdite.
        </p>
        <p>
          Les captures des réalisations clients sont présentées avec l&apos;accord des clients concernés ; leurs marques et
          logos restent leur propriété.
        </p>
        <h3>Crédits</h3>
        <ul>
          <li>Polices Fraunces et Figtree, sous licence SIL Open Font License 1.1.</li>
          <li>Icônes Lucide, sous licence ISC.</li>
        </ul>
      </>
    ),
  },
  {
    id: "donnees",
    title: "Données personnelles et cookies",
    content: (
      <p>
        Le traitement de vos données personnelles et l&apos;utilisation des cookies sont décrits dans la{" "}
        <Link href="/confidentialite">politique de confidentialité</Link>. Ce site n&apos;utilise aucun cookie publicitaire
        ni de pistage.
      </p>
    ),
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    content: (
      <>
        <p>
          Les informations publiées sur ce site sont fournies à titre indicatif et peuvent être modifiées à tout moment.
          Les estimations de prix obtenues avec le configurateur en ligne sont indicatives : seul le devis signé engage
          les parties.
        </p>
        <p>
          Ce site peut contenir des liens vers des sites tiers. {legal.owner} n&apos;exerce aucun contrôle sur ces sites et
          décline toute responsabilité quant à leur contenu.
        </p>
      </>
    ),
  },
  {
    id: "litiges",
    title: "Droit applicable",
    content: (
      <p>
        Les présentes mentions légales sont soumises au droit français. Les conditions applicables aux prestations sont
        détaillées dans les <Link href="/cgv">conditions générales de vente</Link>, qui précisent notamment le recours
        possible à un médiateur de la consommation.
      </p>
    ),
  },
];

export default function MentionsLegalesPage() {
  return (
    <LegalPage
      crumb="Mentions légales"
      title="Mentions légales"
      intro="Les informations obligatoires sur l'éditeur et l'hébergeur de ce site, conformément à la loi pour la confiance dans l'économie numérique (LCEN)."
      sections={sections}
    />
  );
}
