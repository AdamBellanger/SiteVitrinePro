import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { adminAvailable } from "@/lib/admin/account";
import { getAdminSession } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage({ searchParams }: PageProps<"/admin/connexion">) {
  return (
    <main id="contenu" className="grid flex-1 place-items-center px-5 py-12">
      <div className="w-full max-w-sm rounded-xl border border-line bg-surface p-8 shadow-sm">
        <span aria-hidden="true" className="grid size-11 place-items-center rounded-lg bg-ink font-display text-lg text-paper">
          ab
        </span>
        <h1 className="mt-6 text-h3">Espace administration</h1>
        <p className="mt-1 text-ink-muted">Accès réservé. Demandes de devis et messages.</p>
        <Suspense fallback={<div aria-hidden="true" className="mt-8 h-36 animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none" />}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

/** Lu à la requête : déjà connecté ? paramètre ?suite= ? serveur configuré ? */
async function LoginContent({ searchParams }: Pick<PageProps<"/admin/connexion">, "searchParams">) {
  if (await getAdminSession()) redirect("/admin");
  const { suite } = await searchParams;
  if (!(await adminAvailable())) {
    return (
      <p role="status" className="mt-8 rounded-lg bg-warning-soft p-4 text-sm text-warning">
        L&apos;espace admin est désactivé : renseignez <code>ADMIN_PASSWORD</code> et <code>ADMIN_SESSION_SECRET</code> (32
        caractères minimum) dans le fichier <code>.env</code> du serveur, puis redémarrez-le.
      </p>
    );
  }
  return <LoginForm next={typeof suite === "string" ? suite : "/admin"} />;
}
