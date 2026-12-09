"use client";

import { useActionState, useRef, useEffect } from "react";
import { changePassword, type SecurityState } from "@/app/admin/security-actions";
import { Input } from "@/components/ui/field";
import { SubmitButton } from "./submit-button";

const fields = [
  { name: "current", label: "Mot de passe actuel", autoComplete: "current-password" },
  { name: "next", label: "Nouveau mot de passe", autoComplete: "new-password", hint: "12 caractères minimum. Une phrase de passe (4 ou 5 mots) est idéale." },
  { name: "confirm", label: "Confirmez le nouveau mot de passe", autoComplete: "new-password" },
] as const;

export function PasswordForm() {
  const [state, action] = useActionState<SecurityState, FormData>(changePassword, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="space-y-4">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`pw-${f.name}`} className="text-sm font-semibold text-ink">
            {f.label}
          </label>
          {"hint" in f && (
            <p id={`pw-${f.name}-hint`} className="text-sm text-ink-muted">
              {f.hint}
            </p>
          )}
          <Input
            id={`pw-${f.name}`}
            name={f.name}
            type="password"
            autoComplete={f.autoComplete}
            required
            minLength={f.name === "current" ? undefined : 12}
            maxLength={f.name === "current" ? 256 : 128}
            aria-describedby={"hint" in f ? `pw-${f.name}-hint` : undefined}
            className="mt-1.5 h-12"
          />
        </div>
      ))}
      <div>
        <label htmlFor="pw-code" className="text-sm font-semibold text-ink">
          Code de double authentification
        </label>
        <Input id="pw-code" name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={16} className="tabular mt-1.5 h-12 max-w-48 text-lg tracking-[0.2em]" />
      </div>
      <p aria-live="polite" className="min-h-5 text-sm font-semibold">
        {state?.error && <span className="text-danger">{state.error}</span>}
        {state?.ok && <span className="text-success">{state.message}</span>}
      </p>
      <SubmitButton pendingLabel="Modification…">Changer le mot de passe</SubmitButton>
    </form>
  );
}
