import { processSteps } from "@/content/home";

/** Les 4 étapes, réutilisées sur l'accueil et la page Tarifs & méthode. */
export function ProcessSteps() {
  return (
    <ol className="relative mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {/* Fil conducteur horizontal (desktop) */}
      <span aria-hidden="true" className="absolute top-6 right-[12%] left-6 hidden h-px bg-line-strong/40 lg:block" />
      {processSteps.map((step, i) => (
        <li key={step.title} className="reveal relative flex gap-5 lg:block">
          <span className="relative grid size-12 shrink-0 place-items-center rounded-full border border-line bg-paper font-display text-xl text-primary shadow-xs">
            {i + 1}
          </span>
          <div className="lg:mt-6">
            <p className="text-xs font-semibold tracking-wide text-accent-strong uppercase">{step.duration}</p>
            <h3 className="mt-1.5 text-h3">{step.title}</h3>
            <p className="mt-2 text-ink-muted">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
