import { AboutPreview } from '../components/home/AboutPreview';
import { ContactCta } from '../components/home/ContactCta';
import { FeaturedProjects } from '../components/home/FeaturedProjects';
import { Hero } from '../components/home/Hero';
import { RoofIntelligencePreview } from '../components/home/RoofIntelligencePreview';
import { ServicesPreview } from '../components/home/ServicesPreview';
import { site } from '../data/site';
import { usePageMeta } from '../lib/usePageMeta';

export function HomePage() {
  usePageMeta({
    title: 'Skyline Roofing Co. — Residential & Commercial Roofing',
    description: site.description,
  });

  return (
    <>
      <Hero />
      <ServicesPreview />
      <FeaturedProjects />
      <RoofIntelligencePreview />
      <AboutPreview />
      <ContactCta />
    </>
  );
}
