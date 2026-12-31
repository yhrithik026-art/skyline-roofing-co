export type ProjectPropertyType = 'residential' | 'commercial';
export type ProjectMaterialId = 'metal' | 'shingle' | 'tile' | 'flat' | 'slate';

export interface ProjectConcept {
  id: string;
  index: string;
  title: string;
  propertyType: ProjectPropertyType;
  propertyLabel: string;
  materialId: ProjectMaterialId;
  materialLabel: string;
  roofForm: string;
  summary: string;
  concept: string;
  approach: string[];
  imageBase: string;
  imageWidths: number[];
  width: number;
  height: number;
  sizes: string;
  alt: string;
  /** Visual weight in the editorial grid. */
  format: 'landscape' | 'portrait' | 'wide';
}

export const projectFilters = {
  property: [
    { id: 'all', label: 'All projects' },
    { id: 'residential', label: 'Residential' },
    { id: 'commercial', label: 'Commercial' },
  ],
  material: [
    { id: 'all', label: 'All materials' },
    { id: 'metal', label: 'Metal' },
    { id: 'shingle', label: 'Shingle' },
    { id: 'tile', label: 'Tile' },
    { id: 'flat', label: 'Flat' },
    { id: 'slate', label: 'Slate' },
  ],
} as const;

export type ProjectPropertyFilter = (typeof projectFilters.property)[number]['id'];
export type ProjectMaterialFilter = (typeof projectFilters.material)[number]['id'];

export const projectConceptsFull: ProjectConcept[] = [
  {
    id: 'cantilever-house',
    index: '01',
    title: 'Cantilever House',
    propertyType: 'residential',
    propertyLabel: 'Residential',
    materialId: 'metal',
    materialLabel: 'Standing-seam metal',
    roofForm: 'Low-pitch roof following an offset upper volume',
    summary:
      'A stacked contemporary home where a crisp metal roof line follows the cantilevered upper volume and shelters the terrace below.',
    concept:
      'A stacked contemporary home where a crisp metal roof line follows the cantilevered upper volume and shelters the terrace below. The study explores how a single material can unify two offset volumes and give the upper floor a clean, floating edge.',
    approach: [
      'Standing-seam metal in a dark charcoal finish runs continuously over both roof planes.',
      'Folded eaves and a slim gutter line keep the edges crisp against the white render.',
      'The roof pitch is kept modest so the metal reads as a calm cap rather than a dominant shape.',
    ],
    imageBase: 'project-cantilever',
    imageWidths: [800, 1600],
    width: 1600,
    height: 1200,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 92vw, 760px',
    alt: 'Modern white and charcoal house with curved balconies and a terrace, viewed from below',
    format: 'landscape',
  },
  {
    id: 'cedar-courtyard',
    index: '02',
    title: 'Cedar Courtyard',
    propertyType: 'residential',
    propertyLabel: 'Residential',
    materialId: 'shingle',
    materialLabel: 'Architectural shingle',
    roofForm: 'Layered gable and hip roof over a low courtyard plan',
    summary:
      'A warm, low-slung residence pairing deep timber eaves with a layered shingle roof and a quiet garden courtyard.',
    concept:
      'A warm, low-slung residence pairing deep timber eaves with a layered shingle roof and a quiet garden courtyard. The concept looks at how a familiar shingle system can feel tailored when roof edges, gutters and material tones are resolved together.',
    approach: [
      'Deep overhangs shade the glazing and give the shingle courses a strong horizontal line.',
      'A mid-tone architectural shingle is paired with dark fascias and gutters for a calm, grounded palette.',
      'Hip and gable junctions are kept simple so the roof reads as one considered volume.',
    ],
    imageBase: 'project-courtyard',
    imageWidths: [600, 960],
    width: 960,
    height: 1200,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 46vw, 420px',
    alt: 'Modern brick and white courtyard home with dark roof edges and landscaped garden',
    format: 'portrait',
  },
  {
    id: 'exchange-tower',
    index: '03',
    title: 'Exchange Tower',
    propertyType: 'commercial',
    propertyLabel: 'Commercial',
    materialId: 'flat',
    materialLabel: 'Flat roof & terrace waterproofing',
    roofForm: 'Podium flat roof with terraced setback areas',
    summary:
      'A high-rise envelope concept coordinating podium roofing, terrace drainage and long-term maintenance access above the city.',
    concept:
      'A high-rise envelope concept coordinating podium roofing, terrace drainage and long-term maintenance access above the city. The study focuses on the layered waterproofing and drainage strategy that keeps a podium roof usable and serviceable.',
    approach: [
      'Single-ply membrane over tapered insulation falls toward podium drains and scuppers.',
      'Terrace zones are separated from plant areas by raised upstands and walkway protection.',
      'Service routes and roof access are planned into the layout for straightforward maintenance.',
    ],
    imageBase: 'project-commercial',
    imageWidths: [800, 1600],
    width: 1600,
    height: 900,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 92vw, 880px',
    alt: 'Glass and steel office towers viewed from street level against a pale sky',
    format: 'wide',
  },
  {
    id: 'slate-ridge',
    index: '04',
    title: 'Slate Ridge House',
    propertyType: 'residential',
    propertyLabel: 'Residential',
    materialId: 'slate',
    materialLabel: 'Natural slate',
    roofForm: 'Steep gable roof with slate-clad dormers',
    summary:
      'A white-rendered house where a steep natural slate roof and red-framed dormers give the elevation its character.',
    concept:
      'A white-rendered house where a steep natural slate roof and red-framed dormers give the elevation its character. The study explores how slate’s texture and subtle colour variation bring depth to a simple white volume.',
    approach: [
      'Graduated natural slate courses with dark flashings and ridge detailing.',
      'Dormer cheeks are clad in slate so each dormer sits flush with the main roof plane.',
      'Deep eaves and dark gutters frame the roof line against the pale render.',
    ],
    imageBase: 'project-slate',
    imageWidths: [800, 1600],
    width: 1600,
    height: 1200,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 48vw, 560px',
    alt: 'White house with a steep natural slate roof and red-framed dormer windows',
    format: 'landscape',
  },
  {
    id: 'terracotta-house',
    index: '05',
    title: 'Terracotta House',
    propertyType: 'residential',
    propertyLabel: 'Residential',
    materialId: 'tile',
    materialLabel: 'Clay tile',
    roofForm: 'Hipped clay tile roof with tall chimneys',
    summary:
      'An ochre-rendered house beneath a warm terracotta tile roof and tall chimneys, framed by a clear sky.',
    concept:
      'An ochre-rendered house beneath a warm terracotta tile roof and tall chimneys. The concept studies how clay tile, chimney detailing and deep eaves can give a compact home a strong sense of place.',
    approach: [
      'Curved clay tiles laid in an overlapping pattern with matching ridge and hip tiles.',
      'Chimney stacks are flashed and capped to read as part of the roof composition.',
      'Terracotta tones are echoed in the render and timber details for a coherent palette.',
    ],
    imageBase: 'project-terracotta',
    imageWidths: [800, 1600],
    width: 1600,
    height: 1200,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 48vw, 560px',
    alt: 'Ochre-rendered house with a terracotta clay tile roof and tall chimneys against a blue sky',
    format: 'landscape',
  },
  {
    id: 'timber-gable',
    index: '06',
    title: 'Timber Gable House',
    propertyType: 'residential',
    propertyLabel: 'Residential',
    materialId: 'metal',
    materialLabel: 'Standing-seam metal',
    roofForm: 'Steep gable with a dark standing-seam roof',
    summary:
      'A timber-clad gable house whose dark metal roof holds a sharp, quiet silhouette against the evening sky.',
    concept:
      'A timber-clad house whose steep gable is capped by a dark standing-seam roof. The study looks at how a simple, quiet roof form can hold its own against an expressive timber facade.',
    approach: [
      'Dark standing-seam metal wraps the gable with concealed fixings and a slim ridge cap.',
      'Rake and eave details are kept minimal so the silhouette stays sharp.',
      'Roof drainage is hidden behind the cladding line to keep the facade uninterrupted.',
    ],
    imageBase: 'project-timber',
    imageWidths: [640, 1200],
    width: 1200,
    height: 1600,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 44vw, 400px',
    alt: 'Timber-clad gable house with a dark standing-seam metal roof at dusk',
    format: 'portrait',
  },
  {
    id: 'foothill-house',
    index: '07',
    title: 'Foothill House',
    propertyType: 'residential',
    propertyLabel: 'Residential',
    materialId: 'metal',
    materialLabel: 'Standing-seam metal',
    roofForm: 'Low-slung roof with deep timber soffits',
    summary:
      'A low, modern courtyard house beneath a broad roof plane with deep timber soffits sheltering the terrace.',
    concept:
      'A low, wide courtyard house where the roof plane stretches beyond the walls to shelter terraces on two sides. The study considers how a restrained metal roof and warm timber soffits can blur the line between inside and out.',
    approach: [
      'Low-pitch standing-seam metal keeps the roof line calm and continuous over two wings.',
      'Deep timber-lined soffits and eaves shelter glazing and outdoor living areas.',
      'Fascia, gutter and cladding junctions are aligned to keep the perimeter crisp.',
    ],
    imageBase: 'project-foothill',
    imageWidths: [800, 1600],
    width: 1600,
    height: 900,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 92vw, 880px',
    alt: 'Modern courtyard house with a low dark roof, deep timber soffits and a green lawn',
    format: 'wide',
  },
  {
    id: 'harbour-renewal',
    index: '08',
    title: 'Harbour Renewal',
    propertyType: 'commercial',
    propertyLabel: 'Commercial',
    materialId: 'flat',
    materialLabel: 'Flat roof replacement & repairs',
    roofForm: 'Low-slope roof renewal in phased bays',
    summary:
      'A commercial roof renewal concept showing a crew replacing a low-slope roof covering while keeping the building weather-tight in phases.',
    concept:
      'A commercial roof renewal concept showing a crew replacing a low-slope roof covering while keeping the building weather-tight in phases. The study highlights sequencing, safe access and tidy material handling on an occupied site.',
    approach: [
      'Work is sequenced in bays so the building stays weather-tight between stages.',
      'Existing coverings are stripped and disposed of before the new assembly is laid.',
      'Edge protection, access routes and material drops are planned before work starts.',
    ],
    imageBase: 'project-harbour',
    imageWidths: [800, 1600],
    width: 1600,
    height: 1200,
    sizes: '(max-width: 767px) 94vw, (max-width: 1024px) 48vw, 560px',
    alt: 'Roofing crew renewing a low-slope roof with replacement materials staged across the deck',
    format: 'landscape',
  },
];
