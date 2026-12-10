import { z } from "zod";

/**
 * Zod sans compilation à la volée : sinon il teste `new Function()`, que la politique de sécurité
 * du site (CSP sans 'unsafe-eval') bloque et signale dans la console. Performances identiques ici.
 */
z.config({ jitless: true });

export { z };
