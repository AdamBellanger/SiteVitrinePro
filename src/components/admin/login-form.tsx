"use client";

import { LockKeyhole, ShieldCheck } from "lucide-react";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { Input } from "@/components/ui/field";
import { SubmitButton } from "./submit-button";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState<LoginState, FormData>(login, undefined);
  const step = state?.step ?? "password";
  const error = state?.error && (
    <p id="login-error" role="alert" className="mt-2 text-sm font-semibold text-danger">
      {state.error}
    </p>
  );

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="suite" value={next} />
      <input type="hidden" name="step" value={step} />
      {step === "password" ? (
        <div key="password">
          <label htmlFor="password" className="font-semibold text-ink">
            Mot de passe
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={256}
            autoFocus
            aria-invalid={state?.error ? true : undefined}
            aria-describedby={state?.error ? "login-error" : undefined}
            className="mt-2"
          />
          {error}
        </div>
      ) : (
        <div key="code">
          <label htmlFor="code" className="font-semibold text-ink">
            Code de double authentification
          </label>
          <p id="code-hint" className="mt-1 text-sm text-ink-muted">
            Les 6 chiffres affichés dans votre application, ou un code de secours.
          </p>
          <Input
            id="code"
            name="code"
            type="text"
            inputMode="text"
            autoComplete="one-time-code"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={16}
            autoFocus
            aria-invalid={state?.error ? true : undefined}
            aria-describedby={state?.error ? "code-hint login-error" : "code-hint"}
            className="tabular mt-2 text-lg tracking-[0.2em]"
          />
          {error}
        </div>
      )}
      <SubmitButton size="lg" className="w-full" pendingLabel="Vérification…">
        {step === "password" ? <LockKeyhole aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />}
        {step === "password" ? "Continuer" : "Se connecter"}
      </SubmitButton>
    </form>
  );
}
