"use client";

import { Info } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Infobulle « au clic » (toggletip) : fonctionne au clavier, au toucher et avec les lecteurs d'écran,
 * contrairement aux infobulles au survol. Échap ou un clic ailleurs la referme.
 */
export function Toggletip({ label, children, className }: { label: string; children: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <span ref={wrapRef} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        onBlur={(e) => !wrapRef.current?.contains(e.relatedTarget as Node | null) && setOpen(false)}
        className={cn(
          "grid size-tap place-items-center rounded-full text-ink-subtle transition-colors hover:bg-surface-2 hover:text-ink",
          open && "bg-surface-2 text-ink",
        )}
      >
        <Info aria-hidden="true" className="size-[1.1rem]" />
        <span className="sr-only">En savoir plus : {label}</span>
      </button>
      <span id={id} role="status" className="contents">
        {open && (
          <span className="absolute top-[calc(100%+0.25rem)] right-0 z-30 w-[min(18rem,calc(100vw-3rem))] rounded-md bg-ink p-3.5 text-left text-sm leading-relaxed font-normal text-paper shadow-lg">
            {children}
          </span>
        )}
      </span>
    </span>
  );
}
