"use client";

import { useActionState } from "react";
import { saveQuoteNotes, type NotesState } from "@/app/admin/actions";
import { Textarea } from "@/components/ui/field";
import { SubmitButton } from "./submit-button";

/** Notes privées sur un devis (jamais visibles par le client). */
export function NotesForm({ id, notes }: { id: string; notes: string | null }) {
  const [state, action] = useActionState<NotesState, FormData>(saveQuoteNotes, undefined);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <label htmlFor="notes" className="text-sm font-semibold text-ink">
        Notes privées
      </label>
      <p id="notes-hint" className="text-sm text-ink-muted">
        Échanges, points à préciser, ajustements du prix… Jamais visibles par le client.
      </p>
      <Textarea id="notes" name="notes" rows={6} defaultValue={notes ?? ""} aria-describedby="notes-hint" className="mt-2" />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <SubmitButton variant="secondary" pendingLabel="Enregistrement…">
          Enregistrer les notes
        </SubmitButton>
        <p aria-live="polite" className="text-sm">
          {state?.error ? (
            <span className="text-danger">{state.error}</span>
          ) : state?.ok ? (
            <span className="text-success">Notes enregistrées.</span>
          ) : null}
        </p>
      </div>
    </form>
  );
}
