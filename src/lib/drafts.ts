/**
 * Contenus « brouillon » (placeholders marqués {{À COMPLÉTER}}) :
 * visibles en développement pour ne pas les oublier,
 * masqués en production pour ne jamais afficher de faux contenu aux visiteurs.
 * Forcer l'affichage en prod (préprod, relecture) : SHOW_DRAFTS=true
 */
export const showDrafts =
  process.env.NODE_ENV !== "production" || process.env.SHOW_DRAFTS === "true";

export const TODO = "{{À COMPLÉTER}}";
