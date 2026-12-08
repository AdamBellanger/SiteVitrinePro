import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/layout";
import { primaryCta } from "@/content/navigation";
import { Logo } from "./logo";
import { DesktopNav, MobileMenu } from "./site-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur-md">
      <Container className="flex h-18 items-center justify-between gap-3">
        <Logo />
        <DesktopNav />
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ButtonLink href={primaryCta.href} variant="secondary" className="hidden sm:inline-flex lg:hidden xl:inline-flex">
            {primaryCta.label}
          </ButtonLink>
          <ButtonLink href={primaryCta.href} variant="secondary" className="px-4 sm:hidden lg:inline-flex xl:hidden">
            {primaryCta.short}
          </ButtonLink>
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}
