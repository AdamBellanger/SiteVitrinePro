"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "./submit-button";

/** Suppression en deux temps : on demande confirmation avant d'effacer définitivement. */
export function ConfirmDelete({
  action,
  id,
  label,
  warning,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label: string;
  warning: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button variant="ghost" onClick={() => setConfirming(true)} className="text-danger hover:bg-danger-soft">
        <Trash2 aria-hidden="true" />
        {label}
      </Button>
    );
  }

  return (
    <form action={action} role="alertdialog" aria-labelledby={`del-${id}`} className="rounded-lg border border-danger/40 bg-danger-soft p-4">
      <input type="hidden" name="id" value={id} />
      <p id={`del-${id}`} className="text-sm font-semibold text-ink">
        {warning}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <SubmitButton className="bg-danger text-white hover:bg-danger/90" pendingLabel="Suppression…">
          Supprimer définitivement
        </SubmitButton>
        <Button variant="ghost" onClick={() => setConfirming(false)} autoFocus>
          Annuler
        </Button>
      </div>
    </form>
  );
}
