"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Devis", match: (p: string) => p === "/admin" || p.startsWith("/admin/devis") },
  { href: "/admin/messages", label: "Messages", match: (p: string) => p.startsWith("/admin/messages") },
  { href: "/admin/securite", label: "Sécurité", match: (p: string) => p.startsWith("/admin/securite") },
];

/** Le chemin n'est connu qu'à la requête : liens neutres en attendant (pré-rendu). */
export function AdminNav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <ActiveNav />
    </Suspense>
  );
}

function ActiveNav() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Espace admin" className="flex gap-1">
      {links.map((l) => {
        const active = pathname !== null && l.match(pathname);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-tap items-center rounded-full px-4 text-sm font-semibold transition-colors",
              active ? "bg-ink text-paper" : "text-ink-muted hover:bg-surface-2 hover:text-ink",
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
