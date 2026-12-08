# À compléter par Adam

Tout ce que le site ne peut pas inventer. Cochez au fur et à mesure.
Astuce : recherchez `{{À COMPLÉTER}}` dans le projet pour retrouver chaque emplacement.
Sur le site, les mentions légales manquantes apparaissent **surlignées en jaune** ; les projets et avis d'exemple sont visibles en local uniquement.

---

## 1. Obligatoire avant la mise en ligne

Fichier : `src/content/site.ts`

- [ ] **SIRET** (`legal.siret`)
- [ ] **Adresse professionnelle ou de domiciliation** (`legal.address`), affichée dans les mentions légales et les CGV
- [ ] **E-mail professionnel public**, via la variable d'environnement `NEXT_PUBLIC_CONTACT_EMAIL` (ou directement dans `contact.email`)
- [ ] **Nom de domaine**, via `NEXT_PUBLIC_SITE_URL` (ex. `https://www.mon-domaine.fr`)
- [ ] **Médiateur de la consommation** (`legal.mediator` : nom, adresse, site). Obligatoire dès qu'un particulier peut être client. Il faut adhérer à un médiateur agréé (liste officielle sur economie.gouv.fr, rubrique « médiation de la consommation »).
- [ ] **Assurance RC Pro** (`legal.insurance` : assureur + n° de contrat). Si vous n'en avez pas, mettez `null` : la rubrique disparaît.
- [ ] **Date de mise à jour des pages juridiques** (`legal.updatedAt`, ex. « 15 janvier 2027 »)
- [ ] **Prestataire d'envoi des e-mails** dans `src/app/confidentialite/page.tsx` (`emailProvider`). Il sera choisi au jalon 4 : Resend ou votre propre serveur SMTP.
- [ ] **Faire relire les CGV** (`src/app/cgv/page.tsx`) par un juriste ou votre CCI / chambre des métiers. Elles sont rédigées avec soin, mais une relecture est recommandée avant de signer vos premiers devis.

## 2. Vos tarifs

Fichier unique : `src/config/pricing.config.ts`. Tout le site suit : services, tarifs, configurateur, devis PDF.

- [ ] **Prix de départ** de chaque formule (`projectTypes[].base`). Valeurs actuelles d'exemple : vitrine 890 €, application 3 500 €, boutique 2 400 €, refonte 1 200 €, maintenance 39 €/mois
- [ ] **Délais indicatifs** (`projectTypes[].leadTime`)
- [ ] **Prix des options** (`features[].price`)
- [ ] **Contenu & design** : logo, rédaction, photos (`content`)
- [ ] **Majorations pour délai court** (`deadlines[].multiplier`, ex. 1.15 = +15 %)
- [ ] **Taux horaire** hors devis (`hourlyRate`, actuellement 45 €)
- [ ] **Durée de garantie** après mise en ligne (`warrantyDays`, actuellement 30 jours)
- [ ] **Acompte** (`depositRate`, actuellement 30 %) et validité du devis (`quoteValidityDays`, 30 jours)

## 3. Votre contenu

- [ ] **Photo portrait** : déposez `public/adam.jpg` (format portrait, ~1200×1500), puis renseignez `photo` dans `src/content/about.ts`
- [ ] **Parcours** (`src/content/about.ts`, `story`) : option du BTS SIO, école, entreprise d'accueil (si vous voulez la citer)
- [ ] **Compétences** (`src/content/about.ts`, `skills`) : vérifiez que la liste correspond à ce que vous maîtrisez vraiment
- [ ] **Réalisations** (`src/content/projects.ts`) : remplacez les 2 projets d'exemple (`draft: true`) par de vrais projets (projets BTS, clients, projets perso). Captures dans `public/projects/`
- [ ] **Avis clients** (`src/content/testimonials.ts`) : uniquement de vrais avis, avec l'accord écrit du client. La section reste cachée tant que la liste est vide.
- [ ] **Téléphone** (`contact.phone`) : facultatif, laissez `null` pour ne pas l'afficher
- [ ] **Horaires** (`contact.hours`)
- [ ] **LinkedIn / GitHub** (`social`) : facultatif

## 4. Plus tard (non bloquant)

- [ ] Créer la fiche **Google Business Profile** (référencement local Rouen)
- [ ] Choisir un outil de **statistiques respectueux** (Plausible ou Umami). Si vous l'activez, mettez à jour la rubrique « Cookies » de la politique de confidentialité.
- [ ] Ouvrir un **compte bancaire dédié** à l'activité (obligatoire pour une micro-entreprise au-delà de 10 000 € de chiffre d'affaires annuel, deux années de suite)
