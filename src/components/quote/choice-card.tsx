import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Toggletip } from "./toggletip";

type ChoiceCardProps = {
  type: "radio" | "checkbox";
  id: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description?: string;
  /** Prix ou mention affichée à droite (« + 450 € », « Inclus »…) */
  meta?: string;
  icon?: ReactNode;
  /** Explication en langage simple, ouverte via l'infobulle */
  help?: string;
  disabled?: boolean;
  invalid?: boolean;
  size?: "md" | "lg";
};

/**
 * Carte de choix cliquable : un vrai <input> radio/checkbox (accessible au clavier
 * et aux lecteurs d'écran) habillé en carte. Toute la carte est cliquable.
 */
export function ChoiceCard({
  type,
  id,
  name,
  value,
  checked,
  onChange,
  title,
  description,
  meta,
  icon,
  help,
  disabled,
  invalid,
  size = "md",
}: ChoiceCardProps) {
  return (
    <div className="relative h-full has-[button[aria-expanded=true]]:z-20">
      <label
        htmlFor={id}
        className={cn(
          "group flex h-full cursor-pointer gap-4 rounded-lg border bg-surface p-4 transition-[border-color,box-shadow,background-color] duration-200 sm:p-5",
          "hover:border-line-strong/60 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus",
          checked ? "border-primary shadow-[0_0_0_1px_var(--primary)]" : "border-line shadow-xs",
          invalid && !checked && "border-danger/60",
          disabled && "cursor-default opacity-90 hover:border-line",
          size === "lg" && "flex-col sm:p-6",
          help && "pr-14 sm:pr-16",
        )}
      >
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />

        {size === "lg" && icon ? (
          <span className="flex items-start justify-between">
            <span
              aria-hidden="true"
              className={cn(
                "grid size-11 place-items-center rounded-md transition-colors [&_svg]:size-5",
                checked ? "bg-primary text-on-primary" : "bg-primary-soft text-primary",
              )}
            >
              {icon}
            </span>
            <Indicator type={type} checked={checked} />
          </span>
        ) : (
          <Indicator type={type} checked={checked} className="mt-0.5" />
        )}

        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className={cn("font-semibold text-ink", size === "lg" && "font-display text-xl font-medium")}>
              {title}
            </span>
            {meta && size === "md" && <span className="tabular text-sm font-semibold text-ink-muted">{meta}</span>}
          </span>
          {description && <span className="mt-1 text-[0.95rem] text-ink-muted">{description}</span>}
          {meta && size === "lg" && (
            <span className="tabular mt-auto pt-4 text-sm text-ink-muted">
              <span className="font-semibold text-ink">{meta}</span>
            </span>
          )}
        </span>
      </label>

      {help && (
        <Toggletip label={title} className={cn("absolute right-2", size === "lg" ? "top-2" : "top-1/2 -translate-y-1/2")}>
          {help}
        </Toggletip>
      )}
    </div>
  );
}

function Indicator({ type, checked, className }: { type: "radio" | "checkbox"; checked: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 shrink-0 place-items-center border-[1.5px] transition-colors duration-200",
        type === "radio" ? "rounded-full" : "rounded-[5px]",
        checked ? "border-primary bg-primary text-on-primary" : "border-line-strong bg-surface",
        className,
      )}
    >
      {checked &&
        (type === "radio" ? (
          <span className="size-2 rounded-full bg-on-primary" />
        ) : (
          <Check className="size-3.5" strokeWidth={3} />
        ))}
    </span>
  );
}
