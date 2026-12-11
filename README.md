# Site freelance — Adam Bellanger

Site vitrine, configurateur de devis et espace admin pour l'activité de développeur web freelance
(clients partout en France, basé à Rouen).

Next.js 16 (App Router) · TypeScript strict · Tailwind CSS 4 · React Hook Form + Zod · Prisma 7 + SQLite ·
Nodemailer (SMTP) · @react-pdf · Vitest + Playwright · Docker + Caddy.

**Sommaire** : [Installation](#installation-locale) · [Variables d'environnement](#variables-denvironnement) ·
[Devis](#devis--base-de-données-pdf-et-e-mails) · [Admin](#espace-admin-admin) · [Référencement](#référencement) ·
[Tests](#tests) · [Mise en ligne](#mise-en-ligne-docker--caddy) · [Où modifier quoi](#où-modifier-quoi)

## Installation locale

Prérequis : **Node.js 24** (ou 22) et npm.

```bash
cp .env.example .env   # puis complétez les valeurs (voir commentaires du fichier)
npm install            # génère aussi le client Prisma
npm run db:deploy      # crée / met à jour la base SQLite (data/site.db)
npm run dev            # http://localhost:3000
npm run build          # build de production, puis `npm start`
npm run lint
```

En local, laissez `SMTP_USER` / `SMTP_PASS` vides : les e-mails sont écrits dans `data/outbox/` au lieu de partir.

## Variables d'environnement

Toutes sont décrites dans [.env.example](.env.example) (à copier en `.env`, jamais commité).

| Variable                    | Obligatoire        | Rôle                                                                                     |
| --------------------------- | ------------------ | ---------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`      | oui                | Adresse publique (`https://…`, sans `/` final) : canoniques, sitemap, liens des e-mails. **Figée au build** |
| `NEXT_PUBLIC_CONTACT_EMAIL` | oui                | E-mail affiché sur le site et les devis. **Figé au build**                               |
| `SITE_DOMAIN`               | production         | Domaine seul pour Caddy (`exemple.fr`, sans `https://` ni `www`)                         |
| `DATABASE_URL`              | non                | Base SQLite, par défaut `file:./data/site.db`                                            |
| `SMTP_USER` / `SMTP_PASS`   | production         | Compte Gmail + mot de passe d'application. Vides : e-mails écrits dans `data/outbox/`    |
| `SMTP_HOST` / `SMTP_PORT`   | non                | Autre fournisseur SMTP (défaut Gmail, port 465)                                          |
| `NOTIFY_TO`                 | non                | Adresse qui reçoit les notifications (défaut : `NEXT_PUBLIC_CONTACT_EMAIL`)              |
| `IMAP_ENABLED`              | non                | `false` pour ne pas relever les réponses des clients (actif dès que SMTP est configuré)  |
| `IMAP_HOST` / `IMAP_PORT`   | non                | Autre serveur IMAP (défaut Gmail, port 993)                                              |
| `ADMIN_PASSWORD`            | oui                | Mot de passe de la **première** connexion à `/admin` (ensuite modifiable dans l'admin)   |
| `ADMIN_SESSION_SECRET`      | oui                | 32 caractères aléatoires minimum, chiffre le secret 2FA. Ne plus le changer ensuite      |
| `SHOW_DRAFTS`               | non                | `true` pour afficher les contenus `{{À COMPLÉTER}}` en production (relecture)            |

Générer `ADMIN_SESSION_SECRET` :
`node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`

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
| `npm run db:backup`  | copie de la base dans `data/backups/` (14 dernières gardées) |
| `npm run admin:reset`| secours : supprime le compte admin (mot de passe + 2FA)   |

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

## Mise en ligne (Docker + Caddy)

Le site tourne dans Docker sur un serveur Linux (Hetzner Cloud par exemple). Trois services
([docker-compose.yml](docker-compose.yml)) :

- **caddy** : seul service ouvert sur Internet (ports 80 et 443), certificat HTTPS automatique (Let's Encrypt),
  redirection `www` → adresse principale, compression ([Caddyfile](Caddyfile)) ;
- **migrate** : met la base à jour à chaque démarrage, puis s'arrête ;
- **app** : le site (image légère, utilisateur non root, aucun port publié : joignable uniquement par Caddy).

Les données (base SQLite, pièces jointes des clients, sauvegardes) sont dans le volume Docker `site-data` : elles
survivent aux mises à jour et aux redémarrages.

### 1. Serveur

- Hetzner Cloud → nouveau serveur **Ubuntu 24.04**, 2 vCPU / 4 Go de RAM suffisent (avec 2 Go, ajoutez du swap :
  le build Next.js en a besoin). Ajoutez votre clé SSH à la création.
- Emplacement : **Nuremberg ou Falkenstein** (Allemagne), comme l'indique la politique de confidentialité. Un autre
  pays impose de modifier la rubrique « Hébergement » de `src/app/(site)/confidentialite/page.tsx`.
- **Pare-feu** (Hetzner → Firewalls) : autoriser en entrée TCP 22, TCP 80, TCP 443 et UDP 443, rien d'autre.
- Installez Docker et les mises à jour de sécurité automatiques sur le serveur :

  ```bash
  ssh root@IP_DU_SERVEUR
  curl -fsSL https://get.docker.com | sh
  apt install -y unattended-upgrades && dpkg-reconfigure -plow unattended-upgrades
  ```

- Connexion SSH par clé uniquement : dans `/etc/ssh/sshd_config`, vérifiez `PasswordAuthentication no`, puis
  `systemctl restart ssh`. Sans mot de passe SSH, personne ne peut deviner un accès au serveur.

### 2. Nom de domaine

Chez le registraire du domaine, créez deux enregistrements **A** vers l'IPv4 du serveur : `exemple.fr` et
`www.exemple.fr`. N'ajoutez **pas** d'enregistrement AAAA (IPv6) : sans réglage IPv6 dans Docker, toutes les
visites IPv6 arriveraient avec la même adresse, et la limite de tentatives par IP ne pourrait plus les distinguer.

Attendez que `ping exemple.fr` réponde avec l'IP du serveur avant l'étape 4 (sinon Caddy ne peut pas obtenir le
certificat).

### 3. Code et configuration

```bash
git clone https://github.com/AdamBellanger/SiteVitrinePro.git /opt/site
cd /opt/site
cp .env.example .env
nano .env
```

Dépôt privé : créez une « Deploy key » (GitHub → Settings → Deploy keys, lecture seule) avec une clé générée sur le
serveur (`ssh-keygen -t ed25519`), puis clonez avec `git@github.com:AdamBellanger/SiteVitrinePro.git`.

Dans `.env`, au minimum :

```dotenv
NEXT_PUBLIC_SITE_URL=https://exemple.fr
NEXT_PUBLIC_CONTACT_EMAIL=votre@adresse.fr
SITE_DOMAIN=exemple.fr
SMTP_USER=votre-compte@gmail.com
SMTP_PASS=motdepassedapplication
ADMIN_PASSWORD=un-mot-de-passe-long-pour-la-premiere-connexion
ADMIN_SESSION_SECRET=resultat-de-la-commande-node-ci-dessus
```

Puis `chmod 600 .env` (lisible par root uniquement).

### 4. Démarrer

```bash
docker compose up -d --build
docker compose ps            # app « healthy », caddy « running », migrate « exited (0) »
```

Le premier build prend quelques minutes. Ouvrez ensuite `https://exemple.fr`, puis `/admin` pour la première
connexion et la double authentification (voir [Première connexion](#première-connexion)).

### Mettre à jour le site

```bash
cd /opt/site
git pull
docker compose up -d --build
```

Les migrations de base s'appliquent toutes seules. Après un changement de `NEXT_PUBLIC_SITE_URL` ou
`NEXT_PUBLIC_CONTACT_EMAIL`, il faut aussi relancer cette commande (ces valeurs sont figées au build).

### Sauvegardes

```bash
docker compose run --rm migrate npm run db:backup     # copie cohérente, site en marche
```

Sauvegarde automatique chaque nuit à 3 h (`crontab -e` sur le serveur) :

```cron
0 3 * * * cd /opt/site && docker compose run --rm migrate npm run db:backup >> /var/log/site-backup.log 2>&1
```

Les copies restent dans le volume (`data/backups/`, 14 dernières). Pour en garder une **hors du serveur** :

```bash
docker compose cp app:/app/data/backups ./backups      # sur le serveur
scp -r root@IP_DU_SERVEUR:/opt/site/backups .           # depuis votre ordinateur
```

L'option « Backups » de Hetzner (copie quotidienne de tout le serveur) est la solution la plus simple en complément.

Restaurer une sauvegarde :

```bash
docker compose run --rm migrate ls data/backups                          # choisir la copie
docker compose stop app
docker compose run --rm migrate cp data/backups/site-AAAA-MM-JJ….db data/site.db
docker compose start app
```

### Commandes utiles

| Besoin                                     | Commande                                              |
| ------------------------------------------ | ----------------------------------------------------- |
| Voir les journaux du site                  | `docker compose logs -f app`                          |
| Redémarrer le site                         | `docker compose restart app`                          |
| Tout arrêter                               | `docker compose down` (les données sont conservées)   |
| Mot de passe ou téléphone 2FA perdus       | `docker compose run --rm migrate npm run admin:reset` |
| Libérer de la place (anciennes images)     | `docker image prune -f`                               |

### En cas de problème

- **Pas de HTTPS / erreur de certificat** : `docker compose logs caddy`. Le plus souvent, le DNS ne pointe pas encore
  vers le serveur ou le port 80 est fermé dans le pare-feu.
- **`NEXT_PUBLIC_SITE_URL manquant dans .env`** : la variable est vide, `docker compose` refuse de démarrer.
- **Les e-mails ne partent pas** : vérifiez `SMTP_USER` / `SMTP_PASS` (mot de passe d'application Gmail, sans espaces),
  puis `docker compose restart app`.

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
