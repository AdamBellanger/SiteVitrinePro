"use client";

import { LockKeyhole } from "lucide-react";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { Input } from "@/components/ui/field";
import { SubmitButton } from "./submit-button";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState<LoginState, FormData>(login, undefined);
  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="suite" value={next} />
      <div>
        <label htmlFor="password" className="font-semibold text-ink">
          Mot de passe
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={state?.error ? true : undefined}
          aria-describedby={state?.error ? "login-error" : undefined}
          className="mt-2"
        />
        {state?.error && (
          <p id="login-error" role="alert" className="mt-2 text-sm font-semibold text-danger">
            {state.error}
          </p>
        )}
      </div>
      <SubmitButton size="lg" className="w-full" pendingLabel="Connexion…">
        <LockKeyhole aria-hidden="true" />
        Se connecter
      </SubmitButton>
    </form>
  );
}
