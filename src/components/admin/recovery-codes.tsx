"use client";

import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Codes de secours affichés une seule fois, avec copie et téléchargement. */
export function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const [stored, setStored] = useState(false);
  const text = `Codes de secours, espace admin (${new Date().toLocaleDateString("fr-FR")})\nChaque code ne fonctionne qu'une fois.\n\n${codes.join("\n")}\n`;

  return (
    <div role="region" aria-labelledby="codes-title" className="rounded-lg border-2 border-primary bg-primary-soft p-5">
      <h3 id="codes-title" className="font-sans text-base font-semibold text-ink">
        Vos codes de secours
      </h3>
      <p className="mt-1 text-sm text-ink">
        Ils permettent de vous connecter si vous perdez votre téléphone. <strong>Ils ne seront plus jamais affichés</strong> :
        rangez-les dans votre gestionnaire de mots de passe ou imprimez-les.
      </p>
      <ul className="tabular mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 font-mono text-[0.95rem] text-ink">
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          }}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? "Copiés" : "Copier"}
        </Button>
        <a
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`}
          download="codes-de-secours-admin.txt"
          className="inline-flex min-h-tap items-center gap-2 rounded-full border border-line-strong/70 bg-surface px-5 text-sm font-semibold text-ink hover:bg-surface-2"
        >
          <Download aria-hidden="true" className="size-4" />
          Télécharger (.txt)
        </a>
      </div>
      <label className="mt-5 flex min-h-tap items-center gap-3 text-sm font-semibold text-ink">
        <input type="checkbox" checked={stored} onChange={(e) => setStored(e.target.checked)} className="size-5 accent-primary" />
        J&apos;ai rangé ces codes en lieu sûr
      </label>
      <Button className="mt-3" disabled={!stored} onClick={onDone}>
        Terminer
      </Button>
    </div>
  );
}
