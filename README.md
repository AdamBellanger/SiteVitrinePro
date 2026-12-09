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

Accessible avec le mot de passe `ADMIN_PASSWORD` (+ `ADMIN_SESSION_SECRET` pour signer les sessions, voir
`.env.example`). Sans ces deux variables, l'espace est désactivé.

- **Devis** : compteurs (à traiter, envoyés, signés), filtre par statut, fiche détaillée avec le chiffrage,
  les coordonnées, le statut (nouveau → envoyé → accepté / refusé), des notes privées, le PDF à télécharger,
  un bouton « Répondre » (e-mail pré-rempli) et la suppression (droit à l'effacement RGPD).
- **Messages** : messages du formulaire de contact, à marquer comme traités ou à supprimer.

Sécurité : session de 8 h dans un cookie `httpOnly` signé (HMAC-SHA256, `SameSite=Strict`, limité à `/admin`),
5 essais de mot de passe par quart d'heure et par IP, pages non indexées et jamais mises en cache. Le filtre
`src/proxy.ts` redirige les visiteurs non connectés, et chaque page, action et route revérifie la session
(`src/lib/admin/auth.ts`).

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
- Contrastes vérifiés WCAG AA : encre/papier 16,6:1 · texte secondaire 6,4:1 · blanc sur vert 7,9:1 · brique/papier 5,1:1.
