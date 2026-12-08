"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Field, Honeypot, Input, Textarea } from "@/components/ui/field";
import type { QuoteDraft } from "@/lib/quote/draft";
import { contactStepSchema, type ContactStepData, type ContactStepInput } from "@/lib/validation/quote";

type StepContactProps = {
  formId: string;
  defaultValues: QuoteDraft["contact"];
  onChange: (values: QuoteDraft["contact"]) => void;
  onValid: (data: ContactStepData) => void;
};

/** Étape 5 : coordonnées (React Hook Form + Zod, erreurs en ligne, brouillon mis à jour à la frappe). */
export function StepContact({ formId, defaultValues, onChange, onValid }: StepContactProps) {
  const {
    register,
    handleSubmit,
    subscribe,
    formState: { errors },
  } = useForm<ContactStepInput, unknown, ContactStepData>({
    resolver: zodResolver(contactStepSchema),
    mode: "onTouched",
    defaultValues: { ...defaultValues, website: "" },
  });

  // Met à jour le brouillon à la frappe (abonnement, sans re-rendu du formulaire)
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) =>
          onChange({
            name: values.name ?? "",
            email: values.email ?? "",
            phone: values.phone ?? "",
            company: values.company ?? "",
            message: values.message ?? "",
          }),
      }),
    [subscribe, onChange],
  );

  return (
    <form id={formId} onSubmit={handleSubmit(onValid)} noValidate className="relative space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="q-name" label="Votre nom" error={errors.name?.message}>
          {(d) => <Input id="q-name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={d} {...register("name")} />}
        </Field>
        <Field id="q-email" label="Votre e-mail" error={errors.email?.message}>
          {(d) => (
            <Input
              id="q-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={d}
              {...register("email")}
            />
          )}
        </Field>
        <Field id="q-phone" label="Téléphone" optional hint="Si vous préférez un appel." error={errors.phone?.message}>
          {(d) => (
            <Input
              id="q-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={!!errors.phone}
              aria-describedby={d}
              {...register("phone")}
            />
          )}
        </Field>
        <Field id="q-company" label="Entreprise ou association" optional hint="Pour personnaliser le devis." error={errors.company?.message}>
          {(d) => (
            <Input
              id="q-company"
              autoComplete="organization"
              aria-invalid={!!errors.company}
              aria-describedby={d}
              {...register("company")}
            />
          )}
        </Field>
      </div>
      <Field
        id="q-message"
        label="Un mot sur votre projet"
        optional
        hint="Votre activité, un site que vous aimez, une contrainte particulière…"
        error={errors.message?.message}
      >
        {(d) => (
          <Textarea id="q-message" rows={4} aria-invalid={!!errors.message} aria-describedby={d} {...register("message")} />
        )}
      </Field>
      <Honeypot {...register("website")} />
      <p className="text-xs leading-relaxed text-ink-muted">
        Vos informations servent uniquement à établir votre devis et à vous recontacter. Elles ne sont jamais revendues.{" "}
        <Link href="/confidentialite" className="underline underline-offset-2 hover:text-ink">
          Politique de confidentialité
        </Link>
        .
      </p>
    </form>
  );
}
