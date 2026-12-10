"use client";

import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { ServiceIcon } from "@/components/service-icon";
import { buttonStyles } from "@/components/ui/button";
import { mainNav, primaryCta } from "@/content/navigation";
import type { ServiceIcon as ServiceIconName } from "@/content/services";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export type MegaItem = {
  id: string;
  icon: ServiceIconName;
  title: string;
  summary: string;
  price: string;
};

function isActive(pathname: string | null, href: string) {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Referme un menu quand la page change (ajustement d'état pendant le rendu, motif recommandé par React). */
function useCloseOnNavigate(setOpen: (v: boolean) => void, pathname: string | null) {
  const [last, setLast] = useState(pathname);
  if (last !== pathname) {
    setLast(pathname);
    setOpen(false);
  }
  return pathname;
}

/**
 * L'adresse de la page n'est pas connue au pré-rendu des pages dynamiques : en attendant,
 * l'en-tête s'affiche sans lien actif (même rendu, sans clignotement sur les pages statiques).
 */
export function HeaderShell({ megaItems }: { megaItems: MegaItem[] }) {
  return (
    <Suspense fallback={<Header megaItems={megaItems} pathname={null} />}>
      <HeaderWithPath megaItems={megaItems} />
    </Suspense>
  );
}

function HeaderWithPath({ megaItems }: { megaItems: MegaItem[] }) {
  return <Header megaItems={megaItems} pathname={usePathname()} />;
}

function Header({ megaItems, pathname }: { megaItems: MegaItem[]; pathname: string | null }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300",
        scrolled ? "border-line bg-paper/90 shadow-xs backdrop-blur-md" : "border-transparent bg-paper",
      )}
    >
      <div className="mx-auto flex h-18 w-full max-w-site items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />
        <DesktopNav megaItems={megaItems} pathname={pathname} />
        <div className="flex items-center gap-2">
          <Link
            href={primaryCta.href}
            className={cn(
              buttonStyles({ variant: "ink", className: "group h-tap min-h-tap px-4 text-sm lg:h-10 lg:min-h-10" }),
              "max-[339px]:hidden lg:px-5",
            )}
          >
            <span className="sm:hidden">Devis</span>
            <span className="hidden sm:inline xl:hidden">{primaryCta.short}</span>
            <span className="hidden xl:inline">{primaryCta.label}</span>
            <ArrowRight className="hidden transition-transform duration-200 group-hover:translate-x-0.5 sm:block" />
          </Link>
          <ThemeToggle />
          <MobileMenu megaItems={megaItems} pathname={pathname} />
        </div>
      </div>
    </header>
  );
}

/* ───────────────────────── Desktop ───────────────────────── */

const railItem =
  "relative inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[0.95rem] font-medium transition-colors duration-200";

function DesktopNav({ megaItems, pathname }: { megaItems: MegaItem[]; pathname: string | null }) {
  return (
    <nav aria-label="Navigation principale" className="relative hidden lg:block">
      <ul className="flex items-center gap-0.5 rounded-full border border-line bg-surface/80 p-1 shadow-xs">
        {mainNav.map((item) => {
          const active = isActive(pathname, item.href);
          if (item.href === "/services") {
            return (
              <li key={item.href}>
                <ServicesMenu items={megaItems} active={active} pathname={pathname} />
              </li>
            );
          }
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(railItem, active ? "bg-ink text-paper" : "text-ink-muted hover:bg-surface-2 hover:text-ink")}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ServicesMenu({ items, active, pathname }: { items: MegaItem[]; active: boolean; pathname: string | null }) {
  const [open, setOpen] = useState(false);
  useCloseOnNavigate(setOpen, pathname);
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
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

  useEffect(() => () => cancelClose(), []);

  return (
    <div
      ref={wrapRef}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        cancelClose();
        setOpen(true);
      }}
      onPointerLeave={(e) => e.pointerType === "mouse" && scheduleClose()}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          railItem,
          active ? "bg-ink text-paper" : open ? "bg-surface-2 text-ink" : "text-ink-muted hover:bg-surface-2 hover:text-ink",
        )}
      >
        Services
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 transition-transform duration-300 ease-out-soft", open && "rotate-180")}
        />
      </button>

      {/* Pont invisible : évite que le menu se ferme en traversant l'espace entre le bouton et le panneau */}
      <div aria-hidden="true" className={cn("absolute inset-x-0 top-full h-3", !open && "hidden")} />

      <div
        id={panelId}
        className={cn(
          "absolute top-[calc(100%+0.75rem)] left-1/2 w-[min(50rem,calc(100vw-4rem))] -translate-x-1/2",
          "transition-[opacity,transform,visibility] duration-200 ease-out-soft",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="grid grid-cols-[1.55fr_1fr] gap-2 overflow-hidden rounded-xl border border-line bg-surface p-2 shadow-lg">
          <ul className="py-1">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/services#${item.id}`}
                  onClick={() => setOpen(false)}
                  className="group flex items-start gap-4 rounded-lg p-3.5 transition-colors hover:bg-paper"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-md border border-line bg-paper text-primary transition-colors group-hover:border-primary/30 [&_svg]:size-[1.1rem]">
                    <ServiceIcon name={item.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-ink">{item.title}</span>
                      <span className="tabular shrink-0 text-xs text-ink-subtle">{item.price}</span>
                    </span>
                    <span className="mt-0.5 line-clamp-1 text-sm text-ink-muted">{item.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-col rounded-lg bg-surface-2 p-6">
            <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Pas sûr de votre besoin ?</p>
            <p className="mt-3 font-display text-2xl leading-tight text-ink">
              Décrivez votre projet, je vous oriente.
            </p>
            <p className="mt-3 text-sm text-ink-muted">
              Quelques questions simples, une fourchette de prix immédiate.
            </p>
            <div className="mt-auto space-y-1 pt-6">
              <Link
                href={primaryCta.href}
                onClick={() => setOpen(false)}
                className="group flex min-h-tap items-center justify-between border-b border-line-strong/30 font-semibold text-ink"
              >
                Estimer mon projet
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
              <Link
                href="/services"
                onClick={() => setOpen(false)}
                className="group flex min-h-tap items-center justify-between font-semibold text-ink-muted hover:text-ink"
              >
                Tous les services en détail
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Mobile ───────────────────────── */

function MobileMenu({ megaItems, pathname }: { megaItems: MegaItem[]; pathname: string | null }) {
  const [open, setOpen] = useState(false);
  useCloseOnNavigate(setOpen, pathname);
  const [servicesOpen, setServicesOpen] = useState(false);
  const panelId = useId();
  const servicesId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const items = [{ href: "/", label: "Accueil" }, ...mainNav];

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-tap place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-line-strong/50"
      >
        <span className="sr-only">{open ? "Fermer le menu" : "Ouvrir le menu"}</span>
        {/* Icône « deux traits » qui se transforme en croix */}
        <span aria-hidden="true" className="relative block h-3 w-[1.1rem]">
          <span
            className={cn(
              "absolute left-0 h-[1.5px] w-full rounded-full bg-current transition-transform duration-300 ease-out-soft",
              open ? "top-[5px] rotate-45" : "top-0.5",
            )}
          />
          <span
            className={cn(
              "absolute left-0 h-[1.5px] rounded-full bg-current transition-[transform,width] duration-300 ease-out-soft",
              open ? "top-[5px] w-full -rotate-45" : "top-[8.5px] w-2/3",
            )}
          />
        </span>
      </button>

      <div
        ref={panelRef}
        id={panelId}
        inert={!open}
        className={cn(
          "fixed inset-x-0 top-18 bottom-0 z-40 flex flex-col overflow-y-auto bg-paper",
          "transition-[opacity,transform,visibility] duration-300 ease-out-soft",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
        )}
      >
        <nav aria-label="Navigation mobile" className="mx-auto w-full max-w-site flex-1 px-5 pt-4 sm:px-8">
          <ul>
            {items.map((item, i) => {
              const active = isActive(pathname, item.href);
              const number = String(i + 1).padStart(2, "0");
              const rowClass = "flex min-h-16 w-full items-center gap-4 text-left";
              const labelClass = cn("flex-1 font-display text-[1.75rem] leading-none", active ? "text-primary" : "text-ink");

              return (
                <li
                  key={item.href}
                  style={{ transitionDelay: open ? `${60 + i * 35}ms` : "0ms" }}
                  className={cn(
                    "border-b border-line motion-safe:transition-[opacity,transform] motion-safe:duration-500 motion-safe:ease-out-soft",
                    open ? "translate-y-0 opacity-100" : "motion-safe:translate-y-2 motion-safe:opacity-0",
                  )}
                >
                  {item.href === "/services" ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={servicesOpen}
                        aria-controls={servicesId}
                        onClick={() => setServicesOpen((v) => !v)}
                        className={rowClass}
                      >
                        <span className="tabular w-6 text-xs text-ink-subtle">{number}</span>
                        <span className={labelClass}>{item.label}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            "size-5 text-ink-muted transition-transform duration-300",
                            servicesOpen && "rotate-180",
                          )}
                        />
                      </button>
                      <ul id={servicesId} hidden={!servicesOpen} className="pb-4 pl-10">
                        {megaItems.map((s) => (
                          <li key={s.id}>
                            <Link
                              href={`/services#${s.id}`}
                              onClick={() => setOpen(false)}
                              className="flex min-h-tap items-center justify-between gap-3 text-ink-muted hover:text-ink"
                            >
                              <span>{s.title}</span>
                              <span className="tabular shrink-0 text-xs whitespace-nowrap text-ink-subtle">{s.price}</span>
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link
                            href="/services"
                            onClick={() => setOpen(false)}
                            className="flex min-h-tap items-center gap-2 font-semibold text-primary"
                          >
                            Tous les services <ArrowRight aria-hidden="true" className="size-4" />
                          </Link>
                        </li>
                      </ul>
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={rowClass}
                    >
                      <span className="tabular w-6 text-xs text-ink-subtle">{number}</span>
                      <span className={labelClass}>{item.label}</span>
                      <ArrowRight aria-hidden="true" className="size-5 text-ink-subtle" />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mx-auto w-full max-w-site px-5 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8">
          <Link href={primaryCta.href} onClick={() => setOpen(false)} className={buttonStyles({ size: "lg", className: "w-full" })}>
            {primaryCta.label}
            <ArrowRight />
          </Link>
          <p className="mt-4 text-center text-sm text-ink-muted">
            <a href={`mailto:${site.contact.email}`} className="font-semibold text-ink underline underline-offset-4">
              {site.contact.email}
            </a>
            <span aria-hidden="true"> · </span>
            <br className="sm:hidden" />
            Réponse {site.promises.responseTimeLong}
          </p>
        </div>
      </div>
    </div>
  );
}
