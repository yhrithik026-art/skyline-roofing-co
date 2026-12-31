export interface ProcessStep {
  index: string;
  title: string;
  description: string;
}

export const roofingProcess: ProcessStep[] = [
  {
    index: '01',
    title: 'Initial inquiry',
    description:
      'Tell us about the property, the concern and what you want the roof to do. We confirm the property type and the details that will make the first conversation useful.',
  },
  {
    index: '02',
    title: 'Property assessment',
    description:
      'We review the building’s form, roof geometry, access, existing assembly and visible condition so the scope is grounded in the property rather than a guess.',
  },
  {
    index: '03',
    title: 'Material & project planning',
    description:
      'Options are compared side by side — material, profile, colour, detailing and sequence — and the agreed scope is set out clearly before work begins.',
  },
  {
    index: '04',
    title: 'Roofing work',
    description:
      'The selected system is installed in a planned sequence, with attention to weather protection, site safety and tidy, well-managed working areas.',
  },
  {
    index: '05',
    title: 'Final inspection',
    description:
      'The completed roof is reviewed against the agreed scope — junctions, flashings, drainage and finish — and any questions are answered before handover.',
  },
];

export interface ServiceDetail {
  id: 'residential' | 'commercial';
  index: string;
  eyebrow: string;
  title: string;
  lede: string;
  body: string;
  capabilities: { title: string; description: string }[];
  materials: string[];
  imageBase: string;
  imageWidths: number[];
  imageWidth: number;
  imageHeight: number;
  sizes: string;
  alt: string;
  ctaLabel: string;
}

export const serviceDetails: ServiceDetail[] = [
  {
    id: 'residential',
    index: '01',
    eyebrow: 'Residential roofing',
    title: 'Roofs shaped around the home.',
    lede: 'From a complete replacement to a considered repair, residential roofing should protect the building and sharpen the way it looks from the street.',
    body: 'We work with the architecture of each home — its pitch, eaves, gables and material palette — to specify a roof that performs through the seasons and looks resolved from every angle. Whether the goal is a full replacement, a roof on a new home, or a repair that buys the right amount of time, the recommendation starts with the building.',
    capabilities: [
      {
        title: 'Roof replacement',
        description:
          'A complete tear-off and rebuild of the roof assembly, including underlayment, flashing, ventilation and drainage.',
      },
      {
        title: 'New roof installation',
        description:
          'Roof systems planned alongside new construction or an extension, coordinated with the building envelope.',
      },
      {
        title: 'Roof repairs',
        description:
          'Targeted work for damaged coverings, leaks, flashing faults and storm-related issues, with a clear view of what can be repaired and what cannot.',
      },
      {
        title: 'Maintenance planning',
        description:
          'A practical look at drainage, flashings, sealant lines and covering condition so small issues are dealt with before they spread.',
      },
    ],
    materials: ['Asphalt shingles', 'Metal roofing', 'Tile roofing', 'Slate roofing'],
    imageBase: 'service-residential',
    imageWidths: [800, 1400],
    imageWidth: 1400,
    imageHeight: 875,
    sizes: '(max-width: 900px) 94vw, 48vw',
    alt: 'Contemporary timber-clad home with a dark standing-seam roof surrounded by mature trees',
    ctaLabel: 'Plan a residential roof',
  },
  {
    id: 'commercial',
    index: '02',
    eyebrow: 'Commercial roofing',
    title: 'Roof systems that work as hard as the building.',
    lede: 'Commercial roofs are infrastructure. They manage water, support plant and services, and need to be straightforward to inspect and maintain.',
    body: 'We plan commercial roofing around how the property operates — occupancy, access, rooftop equipment, drainage and the sequence of work. From flat and low-slope membrane assemblies to architectural metal, the focus is on a weather-tight, serviceable roof with junctions and drainage resolved before installation.',
    capabilities: [
      {
        title: 'Flat & low-slope roofing',
        description:
          'Membrane roof systems over insulation, with tapered falls, cover boards and edge details planned for the building.',
      },
      {
        title: 'Roof replacement',
        description:
          'Phased removal and replacement of failing roof coverings, sequenced around occupancy and weather exposure.',
      },
      {
        title: 'Roof repairs',
        description:
          'Investigation and repair of leaks, blisters, splits, failed flashings and ponding issues across the existing assembly.',
      },
      {
        title: 'Maintenance planning',
        description:
          'Scheduled checks of drains, scuppers, walkways, penetrations and membrane condition to protect the asset over time.',
      },
      {
        title: 'Waterproofing & drainage',
        description:
          'Detailing for parapets, upstands, plant screens, roof drains and scuppers so water leaves the roof by design.',
      },
    ],
    materials: ['Flat roofing', 'Metal roofing'],
    imageBase: 'service-commercial',
    imageWidths: [800, 1400],
    imageWidth: 1400,
    imageHeight: 875,
    sizes: '(max-width: 900px) 94vw, 48vw',
    alt: 'Angular contemporary commercial building with a faceted metal roof against a bright sky',
    ctaLabel: 'Discuss a commercial roof',
  },
];

export interface MaterialInfo {
  id: 'asphalt' | 'metal' | 'tile' | 'flat' | 'slate';
  index: string;
  name: string;
  tagline: string;
  description: string;
  bestFor: string;
  character: string;
  imageBase: string;
  imageWidths: number[];
  imageWidth: number;
  imageHeight: number;
  sizes: string;
  alt: string;
}

export const roofingMaterials: MaterialInfo[] = [
  {
    id: 'asphalt',
    index: '01',
    name: 'Asphalt Shingles',
    tagline: 'Familiar, versatile, dependable',
    description:
      'Architectural and three-tab shingles remain the most widely used residential covering. Modern architectural shingles layer multiple tones and a heavier profile for depth that suits both traditional and contemporary homes.',
    bestFor: 'Pitched residential roofs and budget-conscious replacements',
    character: 'Layered granular surface · wide colour choice · straightforward repairs',
    imageBase: 'material-asphalt',
    imageWidths: [480, 800],
    imageWidth: 800,
    imageHeight: 600,
    sizes: '(max-width: 640px) 94vw, (max-width: 1100px) 46vw, 360px',
    alt: 'Close-up of dark charcoal scalloped asphalt shingles against a pale wall',
  },
  {
    id: 'metal',
    index: '02',
    name: 'Metal Roofing',
    tagline: 'Clean lines, long service life',
    description:
      'Standing-seam metal gives a roof a crisp, architectural profile with concealed fixings and excellent water shedding. It suits steep residential gables, low-slope commercial roofs and contemporary homes that want a precise edge.',
    bestFor: 'Contemporary homes, rural and coastal builds, commercial low-slope roofs',
    character: 'Concealed-fixing panels · crisp ribs · painted or metallic finishes',
    imageBase: 'material-metal',
    imageWidths: [480, 800],
    imageWidth: 800,
    imageHeight: 600,
    sizes: '(max-width: 640px) 94vw, (max-width: 1100px) 46vw, 360px',
    alt: 'Dark standing-seam metal roof panels beneath a soft grey sky',
  },
  {
    id: 'tile',
    index: '03',
    name: 'Tile Roofing',
    tagline: 'Warm character, enduring profile',
    description:
      'Clay and concrete tiles bring texture, colour and a strong roofscape to a home. Their weight and profile demand a structure and fixing system designed for them, and careful detailing at ridges, hips and valleys.',
    bestFor: 'Mediterranean, Spanish and traditional residential architecture',
    character: 'Profiled or flat interlocking tiles · rich earth tones · deep shadow lines',
    imageBase: 'material-tile',
    imageWidths: [480, 800],
    imageWidth: 800,
    imageHeight: 600,
    sizes: '(max-width: 640px) 94vw, (max-width: 1100px) 46vw, 360px',
    alt: 'Rows of sunlit terracotta clay roof tiles',
  },
  {
    id: 'flat',
    index: '04',
    name: 'Flat Roofing',
    tagline: 'Engineered for low-slope performance',
    description:
      'Single-ply membranes and modified bitumen systems are the workhorses of commercial roofing. Installed over insulation with planned falls, they handle large roof areas, rooftop plant and constant foot traffic when detailed properly.',
    bestFor: 'Commercial flat and low-slope roofs, podiums and terraces',
    character: 'Membrane sheets or torched cap sheets · heat-welded seams · drainage-led layout',
    imageBase: 'material-flat',
    imageWidths: [480, 800],
    imageWidth: 800,
    imageHeight: 600,
    sizes: '(max-width: 640px) 94vw, (max-width: 1100px) 46vw, 360px',
    alt: 'Roofing craftsperson rolling out a waterproof membrane across a flat commercial roof',
  },
  {
    id: 'slate',
    index: '05',
    name: 'Slate Roofing',
    tagline: 'Natural stone, quiet permanence',
    description:
      'Natural slate is chosen for its colour, fine texture and long service life. Each course is laid and fixed individually, making the roof a piece of craftsmanship that ages gracefully alongside masonry and render.',
    bestFor: 'Heritage homes, steep pitches and architecture that rewards detail',
    character: 'Hand-laid natural courses · subtle tonal variation · specialist fixings',
    imageBase: 'material-slate',
    imageWidths: [480, 800],
    imageWidth: 800,
    imageHeight: 600,
    sizes: '(max-width: 640px) 94vw, (max-width: 1100px) 46vw, 360px',
    alt: 'Close-up of natural slate roof courses in varied blue-grey tones',
  },
];
