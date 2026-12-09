import { ArrowUpRight, LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { SubmitButton } from "@/components/admin/submit-button";
import { site } from "@/content/site";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <a
        href="#contenu"
        className="sr-only z-50 rounded-full bg-ink px-5 py-3 font-semibold text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-8">
          <Link href="/admin" className="flex min-h-tap items-center gap-3">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-ink font-display text-paper">
              ab
            </span>
            <span className="leading-tight">
              <span className="block font-display text-lg text-ink">{site.name}</span>
              <span className="block text-xs text-ink-muted">Administration</span>
            </span>
          </Link>
          <div className="order-3 w-full sm:order-none sm:ml-6 sm:w-auto">
            <AdminNav />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Link
              href="/"
              target="_blank"
              className="hidden min-h-tap items-center gap-1 rounded-full px-3 text-sm font-semibold text-ink-muted hover:text-ink md:inline-flex"
            >
              Voir le site
              <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only">(nouvel onglet)</span>
            </Link>
            <form action={logout}>
              <SubmitButton variant="ghost" className="text-sm" pendingLabel="Déconnexion…">
                <LogOut aria-hidden="true" />
                <span className="hidden sm:inline">Se déconnecter</span>
                <span className="sr-only sm:hidden">Se déconnecter</span>
              </SubmitButton>
            </form>
          </div>
        </div>
      </header>
      <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 focus:outline-none sm:px-8 sm:py-12">
        {children}
      </main>
    </>
  );
}
