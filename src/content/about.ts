/**
 * Page À propos — parcours honnête, sans enjoliver.
 * Les passages {{À COMPLÉTER}} sont à préciser (voir TODO.md).
 */

/** Déposez votre photo dans /public/adam.jpg (portrait, ~1200×1500) puis indiquez { src: "/adam.jpg", alt: "…" } */
export const photo: { src: string; alt: string } | null = null;

export const intro =
  "Je m'appelle Adam, je suis développeur web et je vis à Rouen. Je crée des sites et des outils en ligne pour les petites entreprises, les indépendants et les associations, partout en France.";

export const story = [
  "Je suis actuellement apprenti en BTS SIO (Services informatiques aux organisations) {{À COMPLÉTER : option, école, entreprise d'accueil si vous souhaitez la citer}}. Concrètement, je travaille chaque semaine sur de vrais projets en entreprise, avec de vraies contraintes.",
  "En parallèle du développement, j'ai une expérience de technicien en télécoms et infrastructure : serveurs, réseaux, mise en service. C'est ce qui me permet d'héberger vos sites moi-même, proprement et en sécurité, au lieu de tout sous-traiter.",
  "J'ai créé ma micro-entreprise avec une idée simple : les petites structures méritent un site aussi soigné que les grandes, sans le jargon ni les devis opaques. Je ne vous promets pas quinze ans d'expérience. Je vous promets un travail sérieux, des prix annoncés à l'avance et quelqu'un qui répond quand vous écrivez.",
];

/** Compétences réelles — {{À COMPLÉTER}} vérifiez et ajustez la liste */
export const skills = [
  { group: "Sites & applications", items: ["HTML & CSS", "JavaScript & TypeScript", "React & Next.js", "Node.js"] },
  { group: "Données", items: ["SQL", "Prisma", "Formulaires & e-mails automatiques"] },
  { group: "Hébergement & sécurité", items: ["Linux", "Docker", "Serveurs & réseaux", "HTTPS & sauvegardes"] },
];

export const values = [
  {
    title: "Transparence",
    text: "Les prix sont affichés, le devis est détaillé ligne par ligne. Vous savez ce que vous payez et pourquoi.",
  },
  {
    title: "Simplicité",
    text: "Je vous explique les choses avec des mots simples. Si un terme technique est utile, je le traduis.",
  },
  {
    title: "Fiabilité",
    text: "Je donne des délais réalistes et je les tiens. Si un imprévu arrive, vous le savez tout de suite.",
  },
  {
    title: "Indépendance",
    text: "Votre site vous appartient. Je documente tout pour que vous puissiez changer de prestataire si vous le souhaitez.",
  },
];

export const workingWay = [
  { title: "Je réponds vite", text: "Sous 48 h ouvrées, par e-mail ou en visio, selon ce qui vous arrange." },
  { title: "Vous voyez l'avancement", text: "Un lien de prévisualisation pour suivre votre site au fil de sa construction." },
  { title: "Vous validez chaque étape", text: "Maquette d'abord, puis le site complet. Rien n'est publié sans votre accord." },
  { title: "Je reste disponible après", text: "Une question, une modification ? Vous savez à qui écrire." },
];
