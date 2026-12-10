# Site freelance — Adam Bellanger

Site vitrine + configurateur de devis pour l'activité de développeur web freelance (Rouen, Normandie).

> Documentation complète (installation, variables d'environnement, déploiement Docker) : en cours, jalon 7.

## Démarrer

```bash
cp .env.example .env   # puis complétez les valeurs (voir commentaires du fichier)
npm install            # génère aussi le client Prisma
npm run db:deploy      # crée / met à jour la base SQLite (data/site.db)
npm run dev            # http://localhost:3000
npm run build          # build de production
npm run lint
```

## Devis : base de données, PDF et e-mails

À chaque demande envoyée depuis `/devis` :

1. la demande est validée côté serveur (Zod, pot de miel, 3 demandes / 10 min / IP) et le prix est **recalculé** ;
2. elle est enregistrée en base avec un numéro continu **DEV-AAAA-NNN** (`src/lib/quote/store.ts`) ;
3. après la réponse au visiteur : génération du **PDF** (`src/lib/quote/pdf.tsx`), e-mail au client avec le PDF
   (`src/emails/quote-client.tsx`) et notification à Adam (`src/emails/quote-admin.tsx`).

Les messages du formulaire de contact sont aussi enregistrés en base puis notifiés par e-mail.

**Sans `SMTP_USER` / `SMTP_PASS`**, aucun e-mail ne part : ils sont écrits dans `data/outbox/` (HTML + PDF), pratique
pour relire le rendu en développement.

| Commande             | Rôle                                                      |
| -------------------- | --------------------------------------------------------- |
| `npm run db:migrate` | après une modification de `prisma/schema.prisma` (dev)    |
| `npm run db:deploy`  | applique les migrations (production)                      |
| `npm run db:studio`  | interface web pour consulter / corriger la base           |

**Passer à PostgreSQL** : dans `prisma/schema.prisma`, `provider = "postgresql"` ; remplacer
`@prisma/adapter-better-sqlite3` par `@prisma/adapter-pg` dans `src/lib/db.ts` ; `DATABASE_URL=postgresql://…` ;
supprimer `prisma/migrations` puis `npm run db:migrate`.

## Espace admin (`/admin`)

- **Devis** : compteurs, filtre par statut, fiche détaillée (chiffrage, coordonnées, statut, notes privées, PDF,
  « Répondre » par e-mail, suppression pour l'effacement RGPD).
- **Messages** : messages du formulaire de contact, avec réponse depuis l'admin.
- **Échanges avec les clients** (fiche devis ou message) : e-mails rédigés à partir de modèles modifiables
  (envoi du devis avec PDF, relance, lancement du projet, demande de contenus, point d'avancement avec barre de
  progression, mise en ligne, message libre). Les réponses des clients sont relevées dans la boîte Gmail (IMAP,
  toutes les 2 minutes) et s'affichent dans le fil, pièces jointes comprises. Seuls les e-mails des clients connus
  sont importés ; aucun e-mail n'est modifié ni marqué comme lu dans Gmail.
- **Acceptation en ligne** : le bouton « Accepter le devis » de l'e-mail mène à `/devis/accepter/<lien signé>`
  (récapitulatif, CGV, nom). Le devis passe en « Accepté », le client reçoit le PDF « Bon pour accord » et vous êtes
  prévenu. Preuve conservée : date, nom, adresse IP.
- **Sécurité** : double authentification, changement de mot de passe, sessions ouvertes, journal de sécurité.

### Première connexion

1. Renseignez `ADMIN_PASSWORD` (mot de passe initial) et `ADMIN_SESSION_SECRET` dans `.env` (voir `.env.example`).
2. Connectez-vous sur `/admin` : le mot de passe est enregistré haché en base, `ADMIN_PASSWORD` n'est plus lu ensuite.
3. Configurez la **double authentification** (obligatoire) : scannez le QR code avec Google Authenticator,
   Microsoft Authenticator, Aegis, 2FAS ou votre gestionnaire de mots de passe, puis **rangez les 10 codes de secours**.
4. Changez le mot de passe depuis la page Sécurité si besoin.

Mot de passe ou téléphone perdus (sans code de secours) : `npm run admin:reset` sur le serveur, puis reconnexion avec
`ADMIN_PASSWORD`.

### Mesures de sécurité

| Menace                              | Protection                                                                                     |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| Vol ou fuite du mot de passe        | 2FA TOTP obligatoire (RFC 6238), codes à usage unique (anti-rejeu), 10 codes de secours        |
| Force brute                         | 5 échecs / 15 min / IP, plafond global 100 échecs / h, délai sur chaque échec, compteurs en base |
| Fuite de la base                    | Mot de passe en scrypt, secret 2FA chiffré AES-256-GCM, sessions stockées en empreinte SHA-256  |
| Vol de session                      | Cookie `__Host-`, `httpOnly`, `Secure`, `SameSite=Strict` ; 1 h d'inactivité / 8 h max ; révocable |
| CSRF                                | `SameSite=Strict` + vérification d'origine des Server Actions par Next.js                      |
| Injection SQL                       | Requêtes paramétrées Prisma uniquement (aucune requête SQL brute), identifiants validés (Zod)  |
| XSS                                 | Échappement React systématique, aucun HTML brut, CSP, `X-Content-Type-Options`                 |
| Clickjacking                        | `frame-ancestors 'none'` + `X-Frame-Options: DENY`                                             |
| Redirection ouverte                 | Paramètre `?suite=` limité aux chemins `/admin/…`                                              |
| Indexation / cache                  | `noindex`, `Cache-Control: no-store` sur tout `/admin`                                         |
| Surveillance                        | Journal de sécurité (1 an) + e-mail à chaque connexion, blocage, changement de mot de passe/2FA |

Le blocage par IP repose sur l'en-tête `X-Forwarded-For` posé par le reverse proxy (Caddy / Traefik) : le conteneur
Next.js ne doit jamais être exposé directement sur Internet (port 3000 fermé, accès uniquement via le proxy).

## Référencement

- `sitemap.xml` et `robots.txt` générés (`src/app/sitemap.ts`, `src/app/robots.ts`) : pages publiques seulement ;
  `/admin`, `/devis/accepter` et `/devis/merci` sont exclus et marqués `noindex`.
- Chaque page publique : titre, description, URL canonique et aperçu de partage (`pageMetadata` dans `src/lib/seo.ts`).
- Image de partage (LinkedIn, WhatsApp…) générée par `src/app/opengraph-image.tsx` avec la photo `src/assets/og-photo.jpg`.
- Données structurées schema.org sur l'accueil (entreprise, fondateur, prestations et prix de départ) :
  uniquement des faits, aucun avis ni note. Elles suivent `site.ts` et `pricing.config.ts`.
- **En production, `NEXT_PUBLIC_SITE_URL` doit être l'adresse définitive (https://…)** : elle sert aux URL canoniques,
  au plan du site et aux liens des e-mails.

## Tests

```bash
npm test           # tests unitaires (Vitest) : prix, validation, 2FA/chiffrement, lien d'acceptation, relève des e-mails
npm run test:e2e   # tests de bout en bout (Playwright) : ~3 min, compile le site puis le lance sur le port 3100
```

Les tests de bout en bout couvrent le parcours devis, le formulaire de contact, chaque page publique
(référencement, absence d'erreur, affichage mobile, accessibilité WCAG 2.1 AA en mode clair **et** sombre avec axe),
les échanges clients de l'admin (envoi du devis, acceptation en ligne, avancement, réponses) et un test d'intrusion de
l'admin (injection SQL, XSS, CSRF, vol et fixation de session, rejeu de code 2FA, redirections ouvertes, force brute,
en-têtes de sécurité).

Ils tournent sur **leurs propres bases** (`data/test.db`, `data/e2e.db`, recréées à chaque lancement) avec un compte
admin de test et SMTP désactivé : la vraie base, le vrai compte admin et la vraie boîte mail ne sont jamais touchés.
Les e-mails de test sont écrits dans `data/outbox/`.

> Après `npm run test:e2e`, relancez `npm run build` avant un `npm start` local : la compilation de test pointe vers le port 3100.

Premier lancement : `npx playwright install chromium`.

## Où modifier quoi

| Je veux changer…                         | Fichier                                  |
| ---------------------------------------- | ---------------------------------------- |
| Les prix, options, délais, acompte       | `src/config/pricing.config.ts`           |
| Nom, e-mail, SIRET, zone d'intervention  | `src/content/site.ts`                    |
| Textes de l'accueil (hero, étapes…)      | `src/content/home.ts`                    |
| Services (pour qui, ce qui est inclus)   | `src/content/services.ts`                |
| Réalisations                             | `src/content/projects.ts`                |
| Avis clients (vrais avis uniquement)     | `src/content/testimonials.ts`            |
| FAQ                                      | `src/content/faq.ts`                     |
| Page Tarifs (inclus / non inclus, FAQ)   | `src/content/tarifs.ts`                  |
| Page À propos (parcours, photo, valeurs) | `src/content/about.ts`                   |
| Mentions légales, CGV, confidentialité   | `src/app/(site)/<page>/page.tsx` + `site.ts` |
| Couleurs, typographie, rayons, ombres    | `src/app/globals.css` (design tokens)    |

**Liste de tout ce qu'il reste à renseigner : [TODO.md](TODO.md).**

Les contenus marqués `{{À COMPLÉTER}}` avec `draft: true` sont visibles en développement et **masqués en production** (forcer l'affichage : `SHOW_DRAFTS=true`).

## Design system — « Atelier normand »

- Polices : Fraunces (titres) + Figtree (texte), auto-hébergées via `next/font`.
- Couleurs : papier `#f8f6f1`, encre `#14171c`, vert Seine `#0f5b53` (principale), brique `#b4441b` (accent ponctuel).
- Mode sombre : suit le réglage du téléphone/ordinateur, bouton soleil/lune dans l'en-tête pour forcer clair ou sombre
  (choix mémorisé, appliqué avant l'affichage : aucun flash).
- Contrastes vérifiés WCAG AA : encre/papier 16,6:1 · texte secondaire 6,4:1 · blanc sur vert 7,9:1 · brique/papier 5,1:1.
