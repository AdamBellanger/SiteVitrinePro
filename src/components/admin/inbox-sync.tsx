"use client";

import { RefreshCw } from "lucide-react";
import { useActionState } from "react";
import { syncInboxAction, type SyncState } from "@/app/admin/email-actions";
import { SubmitButton } from "./submit-button";

/** Bouton « Relever les réponses » (la relève se fait aussi automatiquement toutes les 2 minutes). */
export function InboxSync({ status }: { status: string }) {
  const [state, action] = useActionState<SyncState, FormData>(syncInboxAction, undefined);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <SubmitButton variant="secondary" pendingLabel="Relève…">
        <RefreshCw aria-hidden="true" />
        Relever les réponses
      </SubmitButton>
      <p aria-live="polite" className="text-sm text-ink-muted">
        {state ? <span className={state.ok ? "text-success" : "text-danger"}>{state.message}</span> : status}
      </p>
    </form>
  );
}
