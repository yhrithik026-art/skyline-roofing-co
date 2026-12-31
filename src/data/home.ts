export interface ServicePreview {
  id: string;
  index: string;
  title: string;
  description: string;
  tags: string[];
  to: string;
  linkLabel: string;
  imageBase: string;
  imageWidths: number[];
  imageWidth: number;
  imageHeight: number;
  sizes: string;
  alt: string;
}

export const servicePreviews: ServicePreview[] = [
  {
    id: 'residential',
    index: '01',
    title: 'Residential Roofing',
    description:
      'Roofs that sharpen the architecture of a home and stand up to everything above it. From full replacements to considered repairs, every detail is resolved with the same care.',
    tags: ['Roof replacement', 'Metal & shingle systems', 'Repairs & restoration'],
    to: '/services#residential',
    linkLabel: 'Explore residential roofing',
    imageBase: 'service-residential',
    imageWidths: [800, 1400],
    imageWidth: 1400,
    imageHeight: 875,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 48vw, 660px',
    alt: 'Contemporary timber-clad home with a dark standing-seam roof surrounded by mature trees',
  },
  {
    id: 'commercial',
    index: '02',
    title: 'Commercial Roofing',
    description:
      'High-performance roof assemblies for commercial buildings, planned around how the property operates — from drainage and access to long-term maintenance.',
    tags: ['Flat & low-slope', 'Architectural metal', 'Maintenance planning'],
    to: '/services#commercial',
    linkLabel: 'Explore commercial roofing',
    imageBase: 'service-commercial',
    imageWidths: [800, 1400],
    imageWidth: 1400,
    imageHeight: 875,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 48vw, 560px',
    alt: 'Angular contemporary commercial building with a faceted metal roof against a bright sky',
  },
];

export interface ProjectConcept {
  id: string;
  index: string;
  title: string;
  meta: string;
  description: string;
  to: string;
  imageBase: string;
  imageWidths: number[];
  imageWidth: number;
  imageHeight: number;
  sizes: string;
  alt: string;
}

export const projectConcepts: ProjectConcept[] = [
  {
    id: 'cantilever-house',
    index: '01',
    title: 'Cantilever House',
    meta: 'Residential · Standing-seam metal',
    description:
      'A stacked contemporary home where a crisp metal roof line follows the cantilevered upper volume and shelters the terrace below.',
    to: '/projects',
    imageBase: 'project-cantilever',
    imageWidths: [800, 1600],
    imageWidth: 1600,
    imageHeight: 1200,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 92vw, 760px',
    alt: 'Modern white and charcoal house with curved balconies and a terrace, viewed from below',
  },
  {
    id: 'cedar-courtyard',
    index: '02',
    title: 'Cedar Courtyard',
    meta: 'Residential · Architectural shingle',
    description:
      'A warm, low-slung residence pairing deep timber eaves with a layered shingle roof and a quiet garden courtyard.',
    to: '/projects',
    imageBase: 'project-courtyard',
    imageWidths: [600, 960],
    imageWidth: 960,
    imageHeight: 1200,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 46vw, 420px',
    alt: 'Modern brick and white courtyard home with dark roof edges and landscaped garden',
  },
  {
    id: 'exchange-tower',
    index: '03',
    title: 'Exchange Tower',
    meta: 'Commercial · Flat roof & terrace waterproofing',
    description:
      'A high-rise envelope concept coordinating podium roofing, terrace drainage and long-term maintenance access above the city.',
    to: '/projects',
    imageBase: 'project-commercial',
    imageWidths: [800, 1600],
    imageWidth: 1600,
    imageHeight: 900,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 92vw, 880px',
    alt: 'Glass and steel office towers viewed from street level against a pale sky',
  },
];

export interface Principle {
  index: string;
  title: string;
  description: string;
}

export const principles: Principle[] = [
  {
    index: '01',
    title: 'Fabric-first thinking',
    description:
      'Every recommendation starts with the building — its form, exposure and the way it is used — never with a one-size-fits-all package.',
  },
  {
    index: '02',
    title: 'One standard, two disciplines',
    description:
      'Residential care and commercial rigour come from the same place: considered detailing, honest materials and careful execution.',
  },
  {
    index: '03',
    title: 'Clarity at every step',
    description:
      'Scope, material choices and next steps are explained plainly, so you always understand what is happening above your head.',
  },
];

export interface IntelligenceStep {
  index: string;
  title: string;
  description: string;
}

export const intelligenceSteps: IntelligenceStep[] = [
  {
    index: '01',
    title: 'Assess your roof',
    description:
      'Answer guided questions about your property type, roof shape, age, existing material and condition. Add photos if you want them kept with your notes.',
  },
  {
    index: '02',
    title: 'Explore materials in 3D',
    description:
      'Rotate, zoom and pan prebuilt residential and commercial models. Switch between asphalt shingles, metal, tile, flat roofing and slate in real time.',
  },
  {
    index: '03',
    title: 'Get an illustrative estimate',
    description:
      'See a low-to-high range and a clear cost breakdown for the USA, Canada or Australia in USD, CAD or AUD — built from transparent, editable rules.',
  },
];
