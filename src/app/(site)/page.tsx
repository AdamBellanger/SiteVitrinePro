import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { Benefits } from "@/components/home/benefits";
import { FaqSection } from "@/components/home/faq-section";
import { FeaturedProjects } from "@/components/home/featured-projects";
import { Hero } from "@/components/home/hero";
import { Process } from "@/components/home/process";
import { ServicesPreview } from "@/components/home/services-preview";
import { Testimonials } from "@/components/home/testimonials";
import { businessJsonLd, homeDescription, homeTitle, pageMetadata, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: homeTitle, description: homeDescription, path: "/", absoluteTitle: true });

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(businessJsonLd()) }} />
      <Hero />
      <Benefits />
      <ServicesPreview />
      <FeaturedProjects />
      <Process />
      <Testimonials />
      <FaqSection />
      <CtaBanner />
    </>
  );
}
