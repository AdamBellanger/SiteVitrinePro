import { LogOut, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import QRCode from "qrcode";
import { Suspense } from "react";
import { revokeOtherSessions, revokeSession } from "@/app/admin/security-actions";
import { PasswordForm } from "@/components/admin/password-form";
import { DetailSkeleton } from "@/components/admin/skeletons";
import { SubmitButton } from "@/components/admin/submit-button";
import { TwoFactorPanel } from "@/components/admin/two-factor-panel";
import { Badge } from "@/components/ui/card";
import { pendingTotpSecret, recoveryCodesLeft } from "@/lib/admin/account";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDateTime, formatShortDate } from "@/lib/admin/format";
import { describeUserAgent, securityEventTypes, type SecurityEventType } from "@/lib/admin/security-log";
import { otpauthUri } from "@/lib/admin/totp";
import { db } from "@/lib/db";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Sécurité" };

export default function SecurityPage() {
  return (
    <>
      <h1 className="text-h2">Sécurité</h1>
      <Suspense fallback={<DetailSkeleton />}>
        <SecurityContent />
      </Suspense>
    </>
  );
}

const card = "rounded-xl border border-line bg-surface p-5 sm:p-6";

async function SecurityContent() {
  const { account, sessionId, twoFactor } = await requireAdmin({ allowWithout2fa: true });

  const [sessions, events] = await Promise.all([
    db.adminSession.findMany({ where: { expiresAt: { gt: new Date() } }, orderBy: { lastSeenAt: "desc" } }),
    db.securityEvent.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
  ]);

  const pending = !twoFactor ? pendingTotpSecret(account) : null;
  const setup = pending
    ? {
        secret: pending.match(/.{1,4}/g)!.join(" "),
        qr:
          "data:image/svg+xml;utf8," +
          encodeURIComponent(
            await QRCode.toString(otpauthUri(pending, "Administration", site.name), {
              type: "svg",
              margin: 1,
              errorCorrectionLevel: "M",
              color: { dark: "#14171c", light: "#ffffff" },
            }),
          ),
      }
    : null;

  return (
    <>
      {!twoFactor && (
        <div role="alert" className="mt-6 flex gap-3 rounded-xl border border-warning/40 bg-warning-soft p-5 text-ink">
          <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
          <p>
            <strong>Étape obligatoire.</strong> Activez la double authentification pour accéder aux devis et aux messages. Elle
            protège les données de vos clients même si votre mot de passe fuite.
          </p>
        </div>
      )}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <section aria-labelledby="tfa-title" className={card}>
          <h2 id="tfa-title" className="text-h3">
            Double authentification
          </h2>
          <div className="mt-4">
            <TwoFactorPanel
              enabled={twoFactor}
              enabledAt={account.totpEnabledAt ? formatShortDate(account.totpEnabledAt) : null}
              recoveryLeft={recoveryCodesLeft(account)}
              setup={setup}
            />
          </div>
        </section>

        <section aria-labelledby="pw-title" className={card}>
          <h2 id="pw-title" className="text-h3">
            Mot de passe
          </h2>
          <p className="mt-1 text-sm text-ink-muted">Dernière modification : {formatDateTime(account.passwordChangedAt)}</p>
          <div className="mt-4">
            {twoFactor ? (
              <PasswordForm />
            ) : (
              <p className="text-sm text-ink-muted">Disponible une fois la double authentification activée.</p>
            )}
          </div>
        </section>
      </div>

      <section aria-labelledby="sessions-title" className={`${card} mt-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="sessions-title" className="text-h3">
            Sessions ouvertes
          </h2>
          {sessions.length > 1 && (
            <form action={revokeOtherSessions}>
              <SubmitButton variant="secondary" pendingLabel="Fermeture…">
                <LogOut aria-hidden="true" />
                Fermer toutes les autres
              </SubmitButton>
            </form>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-muted">Une session se ferme seule après 1 h d&apos;inactivité, ou 8 h au plus.</p>
        <ul className="mt-4 divide-y divide-line">
          {sessions.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-ink">
                  {describeUserAgent(s.userAgent)}{" "}
                  {s.id === sessionId && (
                    <Badge tone="success" className="ml-1">
                      Cette session
                    </Badge>
                  )}
                </p>
                <p className="text-ink-muted">
                  IP {s.ip} · ouverte le {formatDateTime(s.createdAt)} · active le {formatDateTime(s.lastSeenAt)}
                </p>
              </div>
              {s.id !== sessionId && (
                <form action={revokeSession}>
                  <input type="hidden" name="id" value={s.id} />
                  <SubmitButton variant="ghost" className="text-danger" pendingLabel="…">
                    Fermer
                  </SubmitButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="log-title" className={`${card} mt-6`}>
        <h2 id="log-title" className="text-h3">
          Journal de sécurité
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Les 60 derniers évènements. Vous recevez aussi un e-mail à chaque connexion et à chaque évènement sensible. Conservé 1 an.
        </p>
        {events.length === 0 ? (
          <p className="mt-4 text-ink-muted">Aucun évènement.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="text-ink-muted">
                <tr className="border-b border-line">
                  <th scope="col" className="py-2 pr-4 font-semibold">Date</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Évènement</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Adresse IP</th>
                  <th scope="col" className="py-2 font-semibold">Navigateur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {events.map((e) => {
                  const meta = securityEventTypes[e.type as SecurityEventType] ?? { label: e.type, tone: "neutral" as const };
                  return (
                    <tr key={e.id}>
                      <td className="tabular py-2.5 pr-4 whitespace-nowrap text-ink-muted">{formatDateTime(e.createdAt)}</td>
                      <td className="py-2.5 pr-4">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {e.detail && <span className="ml-2 text-ink-muted">{e.detail}</span>}
                      </td>
                      <td className="tabular py-2.5 pr-4 text-ink">{e.ip}</td>
                      <td className="py-2.5 text-ink-muted">{describeUserAgent(e.userAgent)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
