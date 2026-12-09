/** Squelettes de chargement (pas de spinner) ; l'animation est coupée si l'utilisateur réduit les mouvements. */
const pulse = "animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none";

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="mt-8 space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`h-24 ${pulse}`} />
        ))}
      </div>
      <div className={`h-11 w-2/3 ${pulse}`} />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`h-20 ${pulse}`} />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className={`h-5 w-40 ${pulse}`} />
      <div className={`h-12 w-72 ${pulse}`} />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className={`h-96 ${pulse}`} />
        <div className={`h-96 ${pulse}`} />
      </div>
    </div>
  );
}
