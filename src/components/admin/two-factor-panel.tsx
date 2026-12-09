"use client";

import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useActionState, useState } from "react";
import { beginTotpSetup, confirmTotp, newRecoveryCodes, resetTwoFactor, type SecurityState } from "@/app/admin/security-actions";
import { Input } from "@/components/ui/field";
import { RecoveryCodes } from "./recovery-codes";
import { SubmitButton } from "./submit-button";

type Props = {
  enabled: boolean;
  enabledAt: string | null;
  recoveryLeft: number;
  setup: { qr: string; secret: string } | null;
};

function Message({ state }: { state: SecurityState }) {
  if (!state?.error) return null;
  return (
    <p role="alert" className="mt-2 text-sm font-semibold text-danger">
      {state.error}
    </p>
  );
}

function CodeInput({ id, label }: { id: string; label: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <Input
        id={id}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        maxLength={16}
        className="tabular mt-1.5 h-12 max-w-48 text-lg tracking-[0.2em]"
      />
    </div>
  );
}

/**
 * Double authentification : configuration (QR code → premier code → codes de secours),
 * puis gestion (nouveaux codes de secours, changement d'appareil).
 * Les codes de secours restent affichés même après le rafraîchissement de la page.
 */
export function TwoFactorPanel({ enabled, enabledAt, recoveryLeft, setup }: Props) {
  const [confirmState, confirmAction] = useActionState<SecurityState, FormData>(confirmTotp, undefined);
  const [regenState, regenAction] = useActionState<SecurityState, FormData>(newRecoveryCodes, undefined);
  const [resetState, resetAction] = useActionState<SecurityState, FormData>(resetTwoFactor, undefined);
  const [dismissed, setDismissed] = useState<string[][]>([]);
  const codes = [confirmState?.codes, regenState?.codes].find((c) => c && !dismissed.includes(c));

  if (codes) return <RecoveryCodes codes={codes} onDone={() => setDismissed((d) => [...d, codes])} />;

  if (enabled) {
    return (
      <div>
        <p className="flex items-center gap-2 font-semibold text-success">
          <ShieldCheck aria-hidden="true" className="size-5" />
          Active{enabledAt ? ` depuis le ${enabledAt}` : ""}
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Codes de secours restants : <strong className={recoveryLeft <= 3 ? "text-danger" : "text-ink"}>{recoveryLeft} / 10</strong>
          {recoveryLeft <= 3 && " : générez-en de nouveaux."}
        </p>

        <details className="group mt-5 rounded-lg border border-line p-4">
          <summary className="min-h-tap cursor-pointer content-center font-semibold text-ink">Générer de nouveaux codes de secours</summary>
          <form action={regenAction} className="mt-3 space-y-3">
            <p className="text-sm text-ink-muted">Les anciens codes cesseront de fonctionner.</p>
            <CodeInput id="regen-code" label="Code actuel de l'application" />
            <Message state={regenState} />
            <SubmitButton variant="secondary" pendingLabel="Génération…">
              Générer
            </SubmitButton>
          </form>
        </details>

        <details className="mt-3 rounded-lg border border-line p-4">
          <summary className="min-h-tap cursor-pointer content-center font-semibold text-ink">Changer de téléphone</summary>
          <form action={resetAction} className="mt-3 space-y-3">
            <p className="text-sm text-ink-muted">
              La double authentification sera désactivée puis à reconfigurer aussitôt avec le nouvel appareil. Sans votre ancien
              téléphone, utilisez un code de secours.
            </p>
            <div>
              <label htmlFor="reset-current" className="text-sm font-semibold text-ink">
                Mot de passe actuel
              </label>
              <Input id="reset-current" name="current" type="password" autoComplete="current-password" required maxLength={256} className="mt-1.5 h-12" />
            </div>
            <CodeInput id="reset-code" label="Code de l'application ou code de secours" />
            <Message state={resetState} />
            <SubmitButton variant="secondary" pendingLabel="Réinitialisation…">
              Reconfigurer
            </SubmitButton>
          </form>
        </details>
      </div>
    );
  }

  if (!setup) {
    return (
      <div>
        <p className="flex items-center gap-2 font-semibold text-warning">
          <ShieldAlert aria-hidden="true" className="size-5" />
          Pas encore activée
        </p>
        <p className="mt-2 text-sm text-ink-muted">
          En plus du mot de passe, un code à 6 chiffres généré par une application sur votre téléphone sera demandé à chaque
          connexion. Applications gratuites : Google Authenticator, Microsoft Authenticator, Aegis (Android), 2FAS, ou votre
          gestionnaire de mots de passe (NordPass, Bitwarden, 1Password).
        </p>
        <form action={beginTotpSetup} className="mt-4">
          <SubmitButton pendingLabel="Préparation…">Configurer maintenant</SubmitButton>
        </form>
      </div>
    );
  }

  return (
    <ol className="space-y-5">
      <li>
        <p className="font-semibold text-ink">1. Scannez ce QR code avec votre application</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- image générée côté serveur (data URI) */}
        <img src={setup.qr} alt="QR code de configuration de la double authentification" width={184} height={184} className="mt-3 rounded-lg border border-line bg-white p-2" />
        <details className="mt-3">
          <summary className="min-h-tap cursor-pointer content-center text-sm font-semibold text-primary">Impossible de scanner ? Saisir la clé</summary>
          <p className="mt-2 text-sm text-ink-muted">Compte : Administration · type « basé sur le temps ».</p>
          <code className="tabular mt-1 block rounded-md bg-surface-2 px-3 py-2 font-mono text-sm break-all text-ink select-all">{setup.secret}</code>
        </details>
      </li>
      <li>
        <form action={confirmAction} className="space-y-3">
          <p className="font-semibold text-ink">2. Saisissez le code affiché par l&apos;application</p>
          <CodeInput id="setup-code" label="Code à 6 chiffres" />
          <Message state={confirmState} />
          <SubmitButton pendingLabel="Vérification…">Activer la double authentification</SubmitButton>
        </form>
      </li>
    </ol>
  );
}
