import { CtaBanner } from "@/components/cta-banner";
import { Benefits } from "@/components/home/benefits";
import { FaqSection } from "@/components/home/faq-section";
import { FeaturedProjects } from "@/components/home/featured-projects";
import { Hero } from "@/components/home/hero";
import { Process } from "@/components/home/process";
import { ServicesPreview } from "@/components/home/services-preview";
import { Testimonials } from "@/components/home/testimonials";

export default function HomePage() {
  return (
    <>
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
