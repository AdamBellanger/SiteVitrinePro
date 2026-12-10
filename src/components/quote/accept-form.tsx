"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { acceptQuote, type AcceptState } from "@/app/(site)/devis/accepter/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export function AcceptForm({ token, defaultName }: { token: string; defaultName: string }) {
  const [state, action, pending] = useActionState<AcceptState, FormData>(acceptQuote, undefined);

  if (state?.ok) {
    return (
      <div role="status" className="rounded-xl border-2 border-success/40 bg-success-soft p-6">
        <p className="flex items-center gap-2 text-lg font-semibold text-success">
          <CircleCheck aria-hidden="true" className="size-6" />
          Devis accepté, merci !
        </p>
        <p className="mt-2 text-ink">
          Vous allez recevoir une confirmation par e-mail avec le devis « Bon pour accord ». Je reviens vers vous très vite pour
          organiser le démarrage.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="accept-name" className="font-semibold text-ink">
          Votre nom et prénom
        </label>
        <p id="accept-name-hint" className="text-sm text-ink-muted">
          Ils valent signature.
        </p>
        <Input id="accept-name" name="name" defaultValue={defaultName} autoComplete="name" required minLength={3} maxLength={120} aria-describedby="accept-name-hint" className="mt-2" />
      </div>
      <label className="flex items-start gap-3 text-ink">
        <input type="checkbox" name="cgv" required className="mt-1 size-5 shrink-0 accent-primary" />
        <span>
          J&apos;ai lu le devis et les{" "}
          <Link href="/cgv" target="_blank" className="font-semibold text-primary underline underline-offset-4">
            conditions générales de vente
            <span className="sr-only"> (nouvel onglet)</span>
          </Link>
          , et je les accepte. Je donne mon « Bon pour accord ».
        </span>
      </label>
      {state && !state.ok && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Enregistrement…" : "J'accepte le devis"}
      </Button>
    </form>
  );
}
