import { Inbox, Mail, Reply } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { deleteMessage, setMessageHandled } from "@/app/admin/actions";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { ListSkeleton } from "@/components/admin/skeletons";
import { SubmitButton } from "@/components/admin/submit-button";
import { buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { listMessages } from "@/lib/admin/data";
import { formatDateTime } from "@/lib/admin/format";
import { contactSubjects } from "@/lib/validation/contact";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <>
      <h1 className="text-h2">Messages de contact</h1>
      <Suspense fallback={<ListSkeleton rows={3} />}>
        <MessagesContent />
      </Suspense>
    </>
  );
}

async function MessagesContent() {
  const messages = await listMessages();
  const unhandled = messages.filter((m) => !m.handled).length;

  if (messages.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-line-strong/50 px-6 py-16 text-center">
        <Inbox aria-hidden="true" className="size-10 text-ink-subtle" strokeWidth={1.5} />
        <p className="mt-4 font-semibold text-ink">Aucun message pour l&apos;instant.</p>
      </div>
    );
  }

  return (
    <>
      <p className="mt-2 text-ink-muted">
        {unhandled ? `${unhandled} message${unhandled > 1 ? "s" : ""} à traiter` : "Tout est traité."} · {messages.length} au total
      </p>
      <ul className="mt-8 space-y-4">
        {messages.map((m) => (
          <li key={m.id}>
            <article
              aria-labelledby={`msg-${m.id}`}
              className={cn("rounded-xl border p-5 sm:p-6", m.handled ? "border-line bg-surface/60" : "border-line bg-surface shadow-xs")}
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 id={`msg-${m.id}`} className="font-sans text-base font-semibold text-ink">
                    {m.name}
                  </h2>
                  <a href={`mailto:${m.email}`} className="inline-flex min-h-tap items-center gap-2 text-sm break-all text-primary underline underline-offset-4 sm:min-h-0">
                    <Mail aria-hidden="true" className="size-4 shrink-0" />
                    {m.email}
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{contactSubjects.find((s) => s.id === m.subject)?.label ?? m.subject}</Badge>
                  <Badge tone={m.handled ? "success" : "accent"}>{m.handled ? "Traité" : "À traiter"}</Badge>
                </div>
              </header>
              <p className="mt-1 text-xs text-ink-muted">Reçu le {formatDateTime(m.createdAt)}</p>
              <p className={cn("mt-4 whitespace-pre-wrap", m.handled ? "text-ink-muted" : "text-ink")}>{m.message}</p>
              <div className="mt-5 flex flex-wrap items-start gap-2 border-t border-line pt-4">
                <Link href={`/admin/messages/${m.id}`} className={buttonStyles()}>
                  <Reply aria-hidden="true" />
                  {m._count.emails ? `Répondre · ${m._count.emails} échange${m._count.emails > 1 ? "s" : ""}` : "Répondre"}
                </Link>
                <form action={setMessageHandled}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="handled" value={String(!m.handled)} />
                  <SubmitButton variant="secondary" pendingLabel="…">
                    {m.handled ? "Remettre à traiter" : "Marquer comme traité"}
                  </SubmitButton>
                </form>
                <ConfirmDelete
                  action={deleteMessage}
                  id={m.id}
                  label="Supprimer"
                  warning={`Supprimer définitivement le message de ${m.name} ?`}
                />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
