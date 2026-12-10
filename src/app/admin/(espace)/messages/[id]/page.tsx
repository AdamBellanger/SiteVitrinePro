import { ArrowLeft, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Suspense } from "react";
import { deleteMessage } from "@/app/admin/actions";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { EmailComposer } from "@/components/admin/email-composer";
import { EmailThread } from "@/components/admin/email-thread";
import { InboxSync } from "@/components/admin/inbox-sync";
import { DetailSkeleton } from "@/components/admin/skeletons";
import { Badge } from "@/components/ui/card";
import { getMessageForAdmin, getThread } from "@/lib/admin/data";
import { formatDateTime } from "@/lib/admin/format";
import { inboxStatus, syncInbox } from "@/lib/client-mail/inbox";
import { contactTemplates } from "@/lib/client-mail/templates";
import { smtpConfigured } from "@/lib/mail";
import { contactSubjects } from "@/lib/validation/contact";

export const metadata: Metadata = { title: "Message" };

export default function MessagePage({ params }: PageProps<"/admin/messages/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <MessageDetail params={params} />
    </Suspense>
  );
}

const card = "rounded-xl border border-line bg-surface p-5 sm:p-6";

async function MessageDetail({ params }: Pick<PageProps<"/admin/messages/[id]">, "params">) {
  const { id } = await params;
  const m = await getMessageForAdmin(id);
  if (!m) notFound();
  const [emails, inbox] = await Promise.all([getThread({ contactId: m.id }), inboxStatus()]);
  after(() => syncInbox().catch(() => {}));
  const subjectLabel = contactSubjects.find((s) => s.id === m.subject)?.label ?? m.subject;

  return (
    <>
      <Link href="/admin/messages" className="inline-flex min-h-tap items-center gap-2 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Tous les messages
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-h2 break-words">{m.name}</h1>
        <Badge>{subjectLabel}</Badge>
        <Badge tone={m.handled ? "success" : "accent"}>{m.handled ? "Traité" : "À traiter"}</Badge>
      </div>
      <a href={`mailto:${m.email}`} className="mt-1 inline-flex min-h-tap items-center gap-2 break-all text-primary underline underline-offset-4">
        <Mail aria-hidden="true" className="size-4 shrink-0" />
        {m.email}
      </a>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="thread-title" className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="thread-title" className="text-h3">
              Échanges
            </h2>
            {inbox.configured && (
              <InboxSync status={inbox.lastError ? `Dernière relève en échec : ${inbox.lastError}` : inbox.lastSyncAt ? `Relevé le ${formatDateTime(inbox.lastSyncAt)}` : "Jamais relevé"} />
            )}
          </div>
          <div className="mt-4">
            <EmailThread emails={emails} request={{ name: m.name, at: m.createdAt, text: m.message, label: "Formulaire de contact" }} />
          </div>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="compose-title" className={card}>
            <h2 id="compose-title" className="text-h3">
              Répondre
            </h2>
            <div className="mt-4">
              <EmailComposer targetType="contact" targetId={m.id} recipient={m.email} templates={contactTemplates(m.name, subjectLabel)} smtpReady={smtpConfigured()} />
            </div>
          </section>
          <section className="rounded-xl border border-line p-5 sm:p-6">
            <ConfirmDelete action={deleteMessage} id={m.id} label="Supprimer le message" warning={`Supprimer définitivement le message de ${m.name} et tout l'historique des échanges ?`} />
          </section>
        </div>
      </div>
    </>
  );
}
