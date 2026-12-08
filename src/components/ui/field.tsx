import { CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Champs de formulaire accessibles : label associé, aide et erreur reliées
 * via aria-describedby, état aria-invalid, zone tactile ≥ 44 px.
 */

const control =
  "block w-full rounded-md border border-line-strong/70 bg-surface px-4 text-base text-ink shadow-xs " +
  "placeholder:text-ink-subtle transition-[border-color,box-shadow] duration-200 " +
  "hover:border-line-strong focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/20 " +
  "aria-invalid:border-danger aria-invalid:focus:ring-danger/15";

type FieldProps = {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  children: (describedBy: string | undefined) => ReactNode;
  className?: string;
};

export function Field({ id, label, hint, error, optional, children, className }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 font-semibold text-ink">
        <span>{label}</span>
        {optional && <span className="text-sm font-normal text-ink-muted">Facultatif</span>}
      </label>
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <div className="mt-2">{children(describedBy)}</div>
      {error && (
        <p id={errorId} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, "h-13", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-36 resize-y py-3 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        control,
        "h-13 appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10",
        "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23535a64' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

/**
 * Champ « pot de miel » anti-spam : invisible pour les humains (et ignoré des lecteurs d'écran),
 * mais rempli par les robots. Toute soumission où il est rempli est rejetée silencieusement.
 */
export function Honeypot(props: ComponentProps<"input">) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Ne pas remplir ce champ
        <input type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
}
