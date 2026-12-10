import { ArrowDownLeft, ArrowUpRight, FileText, Paperclip } from "lucide-react";
import { Badge } from "@/components/ui/card";
import type { EmailMessage } from "@/generated/prisma/client";
import { formatDateTime } from "@/lib/admin/format";
import { emailKindLabel } from "@/lib/client-mail/kinds";
import { cn } from "@/lib/utils";

type Attachment = { id?: string; filename: string; size: number; skipped?: boolean };

const statusLabel: Record<string, { label: string; tone: "success" | "warning" | "neutral" | "primary" }> = {
  sent: { label: "Envoyé", tone: "success" },
  outbox: { label: "Non envoyé : SMTP non configuré (data/outbox)", tone: "warning" },
  failed: { label: "Échec de l'envoi", tone: "warning" },
  received: { label: "Reçu", tone: "primary" },
};

function size(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

/** Historique des échanges avec un client (texte brut uniquement, échappé par React). */
export function EmailThread({ emails, request }: { emails: EmailMessage[]; request?: { name: string; at: Date; text: string | null; label: string } }) {
  return (
    <ol className="space-y-4">
      {request && (
        <li className="rounded-lg border border-line bg-surface-2/60 p-4">
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <ArrowDownLeft aria-hidden="true" className="size-4 text-primary" />
            <span className="font-semibold text-ink">{request.name}</span>
            <Badge>{request.label}</Badge>
            <span>{formatDateTime(request.at)}</span>
          </p>
          <p className={cn("mt-2 whitespace-pre-wrap break-words", request.text ? "text-ink" : "text-ink-muted")}>{request.text || "Pas de message."}</p>
        </li>
      )}
      {emails.map((e) => {
        const incoming = e.direction === "in";
        const st = statusLabel[e.status] ?? { label: e.status, tone: "neutral" as const };
        const attachments = (Array.isArray(e.attachments) ? e.attachments : []) as Attachment[];
        return (
          <li
            key={e.id}
            className={cn(
              "rounded-lg border p-4",
              incoming ? "border-primary/30 bg-primary-soft/40" : "border-line bg-surface",
              e.status === "failed" && "border-danger/40",
            )}
          >
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              {incoming ? <ArrowDownLeft aria-hidden="true" className="size-4 text-primary" /> : <ArrowUpRight aria-hidden="true" className="size-4" />}
              <span className="font-semibold text-ink">{incoming ? e.fromEmail : `Vous → ${e.toEmail}`}</span>
              {!incoming && <Badge>{emailKindLabel(e.kind)}</Badge>}
              <Badge tone={st.tone}>{st.label}</Badge>
              {incoming && !e.readAt && <Badge tone="accent">Nouveau</Badge>}
              <span>{formatDateTime(e.createdAt)}</span>
            </div>
            <p className="mt-2 font-semibold break-words text-ink">{e.subject}</p>
            <p className="mt-1 whitespace-pre-wrap break-words text-ink">{e.body}</p>
            {e.error && <p className="mt-2 text-sm font-semibold text-danger">Erreur : {e.error}</p>}
            {attachments.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {attachments.map((a, i) => (
                  <li key={a.id ?? i}>
                    {incoming && a.id && !a.skipped ? (
                      <a
                        href={`/admin/pieces-jointes/${e.id}/${a.id}`}
                        className="inline-flex min-h-tap items-center gap-2 rounded-full border border-line-strong/60 bg-surface px-3 text-sm font-semibold text-primary hover:bg-surface-2"
                      >
                        <Paperclip aria-hidden="true" className="size-4" />
                        {a.filename} <span className="font-normal text-ink-muted">({size(a.size)})</span>
                      </a>
                    ) : (
                      <span className="inline-flex min-h-tap items-center gap-2 rounded-full bg-surface-2 px-3 text-sm text-ink-muted">
                        {a.filename.endsWith(".pdf") ? <FileText aria-hidden="true" className="size-4" /> : <Paperclip aria-hidden="true" className="size-4" />}
                        {a.filename} ({size(a.size)}){a.skipped ? " · trop lourd, voir la boîte mail" : ""}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}
