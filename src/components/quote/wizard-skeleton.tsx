/** Squelette affiché le temps que le configurateur récupère un éventuel brouillon. */
export function WizardSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-12">
      <div className="animate-pulse motion-reduce:animate-none">
        <div className="h-3 w-40 rounded-full bg-surface-2" />
        <div className="mt-4 h-1.5 w-full rounded-full bg-surface-2" />
        <div className="mt-10 h-9 w-2/3 rounded-md bg-surface-2" />
        <div className="mt-3 h-4 w-1/2 rounded-full bg-surface-2" />
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 rounded-lg border border-line bg-surface" />
          ))}
        </div>
      </div>
      <div className="hidden h-80 animate-pulse rounded-xl border border-line bg-surface motion-reduce:animate-none lg:block" />
    </div>
  );
}
