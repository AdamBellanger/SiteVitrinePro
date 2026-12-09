"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { sendContactMessage } from "@/app/(site)/contact/actions";
import { Button } from "@/components/ui/button";
import { Field, Honeypot, Input, Select, Textarea } from "@/components/ui/field";
import { contactSchema, contactSubjects, type ContactData, type ContactInput } from "@/lib/validation/contact";

export function ContactForm({ responseTime }: { responseTime: string }) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");
  const successRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<ContactInput, unknown, ContactData>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", subject: "projet", message: "", website: "" },
  });

  // Le focus suit le résultat : message de succès ou résumé d'erreur
  useEffect(() => {
    if (status === "success") successRef.current?.focus();
    if (status === "error") errorRef.current?.focus();
  }, [status]);

  const onSubmit = (data: ContactData) => {
    startTransition(async () => {
      const result = await sendContactMessage(data);
      if (result.ok) {
        setStatus("success");
        reset();
        return;
      }
      setServerMessage(result.message);
      setStatus("error");
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        if (message) setError(field as keyof ContactInput, { message });
      }
    });
  };

  if (status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-lg border border-success/30 bg-success-soft p-8 focus:outline-none"
      >
        <CircleCheck aria-hidden="true" className="size-8 text-success" />
        <h2 className="mt-4 text-h3 text-ink">Message bien reçu, merci !</h2>
        <p className="mt-2 text-ink-muted">
          Je vous réponds personnellement {responseTime}. Pensez à vérifier vos courriers indésirables si vous ne voyez
          rien arriver.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 inline-flex min-h-tap items-center font-semibold text-primary underline underline-offset-4"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative space-y-6" aria-busy={pending}>
      {status === "error" && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="flex gap-3 rounded-md border border-danger/30 bg-danger-soft p-4 text-sm text-danger focus:outline-none"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{serverMessage}</p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="contact-name" label="Votre nom" error={errors.name?.message}>
          {(describedBy) => (
            <Input
              id="contact-name"
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={describedBy}
              {...register("name")}
            />
          )}
        </Field>
        <Field id="contact-email" label="Votre e-mail" error={errors.email?.message}>
          {(describedBy) => (
            <Input
              id="contact-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={describedBy}
              {...register("email")}
            />
          )}
        </Field>
      </div>

      <Field id="contact-subject" label="Sujet" error={errors.subject?.message}>
        {(describedBy) => (
          <Select id="contact-subject" aria-invalid={!!errors.subject} aria-describedby={describedBy} {...register("subject")}>
            {contactSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Field
        id="contact-message"
        label="Votre message"
        hint="Quelques lignes suffisent : votre activité, ce dont vous avez besoin, vos questions."
        error={errors.message?.message}
      >
        {(describedBy) => (
          <Textarea
            id="contact-message"
            rows={6}
            aria-invalid={!!errors.message}
            aria-describedby={describedBy}
            {...register("message")}
          />
        )}
      </Field>

      <Honeypot {...register("website")} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? "Envoi en cours…" : "Envoyer mon message"}
        </Button>
        <p className="text-sm text-ink-muted">Réponse personnelle {responseTime}.</p>
      </div>

      <p className="text-xs leading-relaxed text-ink-muted">
        Vos informations servent uniquement à vous répondre et ne sont jamais revendues. En savoir plus :{" "}
        <Link href="/confidentialite" className="underline underline-offset-2 hover:text-ink">
          politique de confidentialité
        </Link>
        .
      </p>
    </form>
  );
}
