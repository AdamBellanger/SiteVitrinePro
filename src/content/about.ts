/**
 * Page À propos — parcours honnête, sans enjoliver.
 * Les passages {{À COMPLÉTER}} sont à préciser (voir TODO.md).
 */

/** Photo : /public/images/adam.webp (fond transparent, reprise du portfolio). */
export const photo: { src: string; alt: string } | null = {
  src: "/images/adam.webp",
  alt: "Portrait d'Adam Bellanger, souriant, en chemise bleu clair",
};

export const intro =
  "Je m'appelle Adam, je suis développeur web et je vis près de Rouen. Je crée des sites et des outils en ligne pour les petites entreprises, les indépendants et les associations, partout en France.";

export const story = [
  "J'ai commencé par le terrain. Pendant mon bac pro Systèmes numériques (obtenu en 2025 au lycée Campus La Châtaigneraie), j'ai fait sept stages en entreprise : téléphonie, réseaux, vidéosurveillance, dépannage informatique chez les clients.",
  "Aujourd'hui, je prépare un BTS SIO (Services informatiques aux organisations) en alternance à l'IRIS de Rouen, chez Socacom, une entreprise de télécoms et réseaux. J'y travaille chaque semaine pour de vrais clients, avec de vraies contraintes, et j'y ai développé TéléDesk, un outil interne qui évite à l'équipe de recopier des fichiers à la main.",
  "À côté, je conçois des sites et des applications web, et j'administre mon propre serveur. C'est ce double profil qui me permet de livrer un site complet : je le développe, je le mets en ligne et je l'héberge moi-même, proprement et en sécurité, sans tout sous-traiter.",
  "Je lance mon activité de freelance avec une idée simple : les petites structures méritent un site aussi soigné que les grandes, sans jargon ni devis opaque. Je ne vous promets pas quinze ans d'expérience. Je vous promets un travail sérieux, des prix annoncés à l'avance et quelqu'un qui répond quand vous écrivez.",
];

/** Compétences réelles (reprises du portfolio) */
export const skills = [
  { group: "Sites & applications", items: ["HTML & CSS", "JavaScript & TypeScript", "React & Next.js", "Tailwind CSS", "Animations (Framer Motion, GSAP)"] },
  { group: "Serveur & données", items: ["Node.js", "PHP", "Python", "MySQL", "PostgreSQL", "Paiement Stripe"] },
  { group: "Hébergement & sécurité", items: ["Linux", "Docker", "HTTPS & reverse proxy", "Sauvegardes & surveillance", "Pare-feu & VPN"] },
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
