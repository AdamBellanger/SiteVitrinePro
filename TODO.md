# À compléter par Adam

Tout ce que le site ne peut pas inventer. Cochez au fur et à mesure.
Astuce : recherchez `{{À COMPLÉTER}}` dans le projet pour retrouver chaque emplacement.
Sur le site, les mentions légales manquantes apparaissent **surlignées en jaune** ; les projets et avis d'exemple sont visibles en local uniquement.

---

## 1. Obligatoire avant la mise en ligne

- [ ] **Déclarer la micro-entreprise** sur formalites.entreprise.gouv.fr (gratuit). En décembre 2026, aucune entreprise n'apparaît encore à votre nom dans l'annuaire officiel : sans SIRET, impossible de facturer.
- [ ] **Vérifier votre contrat d'apprentissage** : pas de clause d'exclusivité ni de non-concurrence. Prévenez Socacom par politesse, d'autant que vous citez l'entreprise sur la page À propos et dans la réalisation TéléDesk (retirez ces mentions si elle préfère).

Fichier : `src/content/site.ts`

- [ ] **SIRET** (`legal.siret`), une fois la micro-entreprise déclarée
- [ ] **Adresse professionnelle ou de domiciliation** (`legal.address`), affichée dans les mentions légales et les CGV
- [x] **E-mail public** : `compteproadam.bellanger@gmail.com` (celui de votre portfolio). Idéalement, passez plus tard à une adresse sur votre domaine (`contact@…`) via `NEXT_PUBLIC_CONTACT_EMAIL`
- [ ] **Nom de domaine** `adambellanger.pro` : sur le serveur, `NEXT_PUBLIC_SITE_URL=https://adambellanger.pro` et `SITE_DOMAIN=adambellanger.pro` dans `.env`, plus deux enregistrements DNS de type A (`adambellanger.pro` et `www.adambellanger.pro`) vers l'IP du serveur
- [ ] **Médiateur de la consommation** (`legal.mediator` : nom, adresse, site). Obligatoire dès qu'un particulier peut être client. Il faut adhérer à un médiateur agréé (liste officielle sur economie.gouv.fr, rubrique « médiation de la consommation »).
- [ ] **Assurance RC Pro** (`legal.insurance` : assureur + n° de contrat). Si vous n'en avez pas, mettez `null` : la rubrique disparaît.
- [ ] **Date de mise à jour des pages juridiques** (`legal.updatedAt`, ex. « 15 janvier 2027 »)
- [ ] **E-mails** : dans le `.env` du serveur, renseignez `SMTP_USER` (votre Gmail) et `SMTP_PASS` (mot de passe d'application Google, le même principe que pour votre portfolio). Sans eux, rien ne part : les e-mails sont seulement enregistrés dans `data/outbox/`. Si vous quittez Gmail, mettez à jour `emailProvider` dans `src/app/(site)/confidentialite/page.tsx`.
- [ ] **Espace admin** : sur le serveur, choisissez un `ADMIN_PASSWORD` long et différent de celui de développement, et générez un nouvel `ADMIN_SESSION_SECRET` (commande dans `.env.example`). À la première connexion, configurez la double authentification avec votre téléphone et rangez les 10 codes de secours dans votre gestionnaire de mots de passe.
- [ ] **Réponses des clients dans l'admin** : avec `SMTP_USER` / `SMTP_PASS` renseignés, la relève IMAP de Gmail est automatique. Vérifiez dans Gmail (Paramètres › Transfert et POP/IMAP) que l'accès IMAP est activé. Les CGV doivent prévoir l'acceptation en ligne du devis (case à cocher + nom), c'est le cas dans la version actuelle à faire relire.
- [ ] **Mettre le site en ligne** : serveur Hetzner (en Allemagne), nom de domaine, `.env` de production, puis `docker compose up -d --build`. Pas à pas complet dans le README, rubrique « Mise en ligne ». Programmez aussi la sauvegarde nocturne de la base (même rubrique).
- [ ] **Faire relire les CGV** (`src/app/(site)/cgv/page.tsx`) par un juriste ou votre CCI / chambre des métiers. Elles sont rédigées avec soin, mais une relecture est recommandée avant de signer vos premiers devis.

## 2. Vos tarifs

Fichier unique : `src/config/pricing.config.ts`. Tout le site suit : services, tarifs, configurateur, devis PDF.

Les prix ont été baissés en décembre 2026, d'après le marché : site vitrine en freelance 800 à 3 000 € (médiane France autour de 1 200 €), TJM d'un junior en région 270 à 360 € par jour, maintenance de PME 40 à 120 € par mois. Vous êtes volontairement en dessous, ce qui est cohérent pour démarrer. Remontez-les dès que vous aurez vos premiers avis clients.

- [ ] **Prix de départ** (`projectTypes[].base`) : vitrine 490 €, refonte 590 €, boutique 1 190 €, application 1 490 €, maintenance 25 €/mois
- [ ] **Délais indicatifs** (`projectTypes[].leadTime`)
- [ ] **Prix des options** (`features[].price`)
- [ ] **Contenu & design** : logo, rédaction, photos (`content`)
- [ ] **Majorations pour délai court** (`deadlines[].multiplier` : +10 % dans le mois, +25 % sous 2 semaines)
- [ ] **Taux horaire** hors devis (`hourlyRate`, actuellement 30 €)
- [ ] **Durée de garantie** après mise en ligne (`warrantyDays`, actuellement 30 jours)
- [ ] **Acompte** (`depositRate`, actuellement 30 %) et validité du devis (`quoteValidityDays`, 30 jours)

## 3. Votre contenu

- [x] **Photo portrait** : celle du portfolio (`public/images/adam.webp`)
- [x] **Parcours** et **compétences** (`src/content/about.ts`) : repris de votre portfolio (bac pro SN 2025, BTS SIO SISR à l'IRIS en alternance chez Socacom, homelab). Relisez pour valider le ton
- [x] **Réalisations** (`src/content/projects.ts`) : TéléDesk, QR Drop, portfolio, ce site, serveur. Ajoutez vos premiers clients dès que possible : c'est ce qui rassure le plus
- [ ] **Avis clients** (`src/content/testimonials.ts`) : uniquement de vrais avis, avec l'accord écrit du client. La section reste cachée tant que la liste est vide.
- [ ] **Téléphone** (`contact.phone`) : facultatif, laissez `null` pour ne pas l'afficher
- [ ] **Horaires** (`contact.hours`)
- [x] **LinkedIn / GitHub / portfolio** (`social`)

## 4. Avis clients (jamais de faux avis)

La section « Avis » du site reste cachée tant que `src/content/testimonials.ts` est vide.

- [ ] Créer la fiche **Google Business Profile** : c'est là que les premiers clients laisseront leur avis (et elle aide le référencement local)
- [ ] Faire **1 à 3 premiers sites à prix réduit**, en échange d'un avis honnête et du droit de les montrer dans les réalisations (accord écrit du client)
- [ ] Plus tard, à partir d'une dizaine de clients : ouvrir un profil **Trustpilot**

## 5. Plus tard (non bloquant)

- [ ] Déclarer le site dans **Google Search Console** et y envoyer le plan du site (`https://votre-domaine/sitemap.xml`)
- [ ] Choisir un outil de **statistiques respectueux** (Plausible ou Umami). Si vous l'activez, mettez à jour la rubrique « Cookies » de la politique de confidentialité.
- [ ] Ouvrir un **compte bancaire dédié** à l'activité (obligatoire pour une micro-entreprise au-delà de 10 000 € de chiffre d'affaires annuel, deux années de suite)
