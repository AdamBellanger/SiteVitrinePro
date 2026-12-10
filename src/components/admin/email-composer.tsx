"use client";

import { Send } from "lucide-react";
import { useActionState, useState } from "react";
import { sendClientEmailAction, type SendEmailState } from "@/app/admin/email-actions";
import { Input, Textarea } from "@/components/ui/field";
import type { EmailTemplate } from "@/lib/client-mail/kinds";
import { cn } from "@/lib/utils";
import { SubmitButton } from "./submit-button";

type Props = {
  targetType: "quote" | "contact";
  targetId: string;
  recipient: string;
  templates: EmailTemplate[];
  smtpReady: boolean;
  progress?: number | null;
};

/** Rédaction d'un e-mail au client à partir d'un modèle modifiable. */
export function EmailComposer({ targetType, targetId, recipient, templates, smtpReady, progress: initialProgress }: Props) {
  const [index, setIndex] = useState(0);
  const t = templates[index];
  const [subject, setSubject] = useState(t.subject);
  const [body, setBody] = useState(t.body);
  const [attachPdf, setAttachPdf] = useState(t.attachPdf);
  const [acceptButton, setAcceptButton] = useState(t.acceptButton);
  const [progress, setProgress] = useState(initialProgress ?? 50);

  function choose(i: number) {
    const next = templates[i];
    if (body.trim() !== templates[index].body.trim() && !window.confirm("Remplacer le texte en cours par ce modèle ?")) return;
    setIndex(i);
    setSubject(next.subject);
    setBody(next.body);
    setAttachPdf(next.attachPdf);
    setAcceptButton(next.acceptButton);
  }

  // Après un envoi réussi : retour au message libre, vide
  const [state, action] = useActionState<SendEmailState, FormData>(async (prev, formData) => {
    const result = await sendClientEmailAction(prev, formData);
    if (result?.ok) {
      setIndex(0);
      setSubject(templates[0].subject);
      setBody(templates[0].body);
      setAttachPdf(templates[0].attachPdf);
      setAcceptButton(templates[0].acceptButton);
    }
    return result;
  }, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetId" value={targetId} />
      <input type="hidden" name="kind" value={t.kind} />

      <fieldset>
        <legend className="text-sm font-semibold text-ink">Modèle</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {templates.map((tpl, i) => (
            <button
              key={`${tpl.kind}-${i}`}
              type="button"
              aria-pressed={i === index}
              onClick={() => i !== index && choose(i)}
              className={cn(
                "min-h-tap rounded-full border px-4 text-sm font-semibold transition-colors",
                i === index ? "border-ink bg-ink text-paper" : "border-line-strong/60 bg-surface text-ink hover:bg-surface-2",
              )}
            >
              {tpl.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-muted">{t.hint}</p>
      </fieldset>

      <div>
        <label htmlFor="mail-subject" className="text-sm font-semibold text-ink">
          Objet
        </label>
        <Input id="mail-subject" name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} required maxLength={200} className="mt-1.5 h-12" />
      </div>

      {t.progress && (
        <div>
          <label htmlFor="mail-progress" className="flex justify-between text-sm font-semibold text-ink">
            <span>Avancement du projet</span>
            <span className="tabular">{progress} %</span>
          </label>
          <input
            id="mail-progress"
            name="progress"
            type="range"
            min={0}
            max={100}
            step={5}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="mt-2 w-full accent-primary"
          />
        </div>
      )}

      <div>
        <label htmlFor="mail-body" className="text-sm font-semibold text-ink">
          Message
        </label>
        <p id="mail-body-hint" className="text-sm text-ink-muted">
          Votre signature est ajoutée automatiquement.
        </p>
        <Textarea
          id="mail-body"
          name="body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          maxLength={20000}
          rows={12}
          aria-describedby="mail-body-hint"
          className="mt-1.5 min-h-64"
        />
      </div>

      {targetType === "quote" && (
        <div className="space-y-1">
          <label className="flex min-h-tap items-center gap-3 text-sm text-ink">
            <input type="checkbox" name="attachPdf" checked={attachPdf} onChange={(e) => setAttachPdf(e.target.checked)} className="size-5 accent-primary" />
            Joindre le devis en PDF
          </label>
          <label className="flex min-h-tap items-center gap-3 text-sm text-ink">
            <input type="checkbox" name="acceptButton" checked={acceptButton} onChange={(e) => setAcceptButton(e.target.checked)} className="size-5 accent-primary" />
            Ajouter le bouton « Accepter le devis en ligne »
          </label>
        </div>
      )}

      {!smtpReady && (
        <p className="rounded-lg bg-warning-soft p-3 text-sm text-warning">
          Envoi réel désactivé : <code>SMTP_USER</code> et <code>SMTP_PASS</code> ne sont pas renseignés. L&apos;e-mail sera
          enregistré dans <code>data/outbox/</code> pour relecture.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingLabel="Envoi…">
          <Send aria-hidden="true" />
          Envoyer à {recipient}
        </SubmitButton>
        <p aria-live="polite" className="text-sm font-semibold">
          {state?.ok && <span className="text-success">{state.status === "sent" ? "E-mail envoyé." : "E-mail enregistré dans data/outbox (non envoyé)."}</span>}
          {state && !state.ok && <span className="text-danger">{state.error}</span>}
        </p>
      </div>
    </form>
  );
}
