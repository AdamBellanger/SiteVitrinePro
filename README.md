# Site freelance — Adam Bellanger

Site vitrine + configurateur de devis pour l'activité de développeur web freelance (Rouen, Normandie).

> Documentation complète (installation, variables d'environnement, déploiement Docker) : en cours, jalon 7.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de production
npm run lint
```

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
| Mentions légales, CGV, confidentialité   | `src/app/<page>/page.tsx` + `site.ts`    |
| Couleurs, typographie, rayons, ombres    | `src/app/globals.css` (design tokens)    |

**Liste de tout ce qu'il reste à renseigner : [TODO.md](TODO.md).**

Les contenus marqués `{{À COMPLÉTER}}` avec `draft: true` sont visibles en développement et **masqués en production** (forcer l'affichage : `SHOW_DRAFTS=true`).

## Design system — « Atelier normand »

- Polices : Fraunces (titres) + Figtree (texte), auto-hébergées via `next/font`.
- Couleurs : papier `#f8f6f1`, encre `#14171c`, vert Seine `#0f5b53` (principale), brique `#b4441b` (accent ponctuel).
- Contrastes vérifiés WCAG AA : encre/papier 16,6:1 · texte secondaire 6,4:1 · blanc sur vert 7,9:1 · brique/papier 5,1:1.
