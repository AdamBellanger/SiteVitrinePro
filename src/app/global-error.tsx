"use client";

import "./globals.css";

/**
 * Dernier filet de sécurité : remplace le layout racine en cas d'erreur grave.
 * Il doit fournir ses propres <html> et <body>, et rester autonome (pas d'en-tête ni de polices).
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fr">
      <body className="grid min-h-screen place-items-center bg-paper p-6 text-ink">
        <title>Erreur | Adam Bellanger</title>
        <main className="max-w-lg text-center">
          <p className="text-sm font-semibold tracking-wide text-accent-strong">Erreur 500</p>
          <h1 className="mt-4 font-serif text-4xl">Le site rencontre un problème.</h1>
          <p className="mt-4 text-ink-muted">Merci de réessayer dans un instant. Toutes mes excuses pour la gêne.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => retry()}
              className="min-h-tap rounded-full bg-primary px-6 font-semibold text-on-primary"
            >
              Réessayer
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- le routeur peut être indisponible ici */}
            <a href="/" className="inline-flex min-h-tap items-center justify-center rounded-full border border-line-strong/60 px-6 font-semibold">
              Retour à l&apos;accueil
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
