export type PropertyType = 'residential' | 'commercial';
export type CountryCode = 'usa' | 'canada' | 'australia';
export type Unit = 'imperial' | 'metric';
export type RoofShape = 'gable' | 'hip' | 'complex' | 'flat';
export type PitchId = 'p3' | 'p6' | 'p9' | 'p12' | 'flat';
export type MaterialId = 'asphalt' | 'metal' | 'tile' | 'flat' | 'slate';
export type ExistingMaterial = MaterialId | 'none' | 'unsure';
export type ProjectType = 'repair' | 'replacement' | 'new';
export type IssueId = 'missing' | 'leaks' | 'cracks' | 'pooling' | 'storm';
export type OptionId = 'removal' | 'underlayment' | 'flashing' | 'ventilation' | 'gutters';
export type AreaMethod = 'calculated' | 'manual';
export type StudioModel = 'gable' | 'hip' | 'flat';
export type ViewMode = 'realistic' | 'architectural';

export interface CountryConfig {
  id: CountryCode;
  name: string;
  shortName: string;
  currency: 'USD' | 'CAD' | 'AUD';
  locale: string;
  defaultUnit: Unit;
  /** Regional material and labor indices applied to USD base rates. */
  regionMaterial: number;
  regionLabor: number;
  /** Illustrative fixed planning exchange rate from USD. */
  fxToLocal: number;
  postalLabel: string;
  postalHint: string;
  postalPlaceholder: string;
  postalPattern: RegExp;
  postalError: string;
  postalInputMode: 'numeric' | 'text';
  postalMaxLength: number;
}

export const countries: Record<CountryCode, CountryConfig> = {
  usa: {
    id: 'usa',
    name: 'United States',
    shortName: 'USA',
    currency: 'USD',
    locale: 'en-US',
    defaultUnit: 'imperial',
    regionMaterial: 1.0,
    regionLabor: 1.0,
    fxToLocal: 1.0,
    postalLabel: 'ZIP code',
    postalHint: '5-digit ZIP code; ZIP+4 is also accepted.',
    postalPlaceholder: 'e.g. 80202',
    postalPattern: /^\d{5}(-\d{4})?$/,
    postalError: 'Enter a valid US ZIP code, such as 80202 or 80202-1234.',
    postalInputMode: 'numeric',
    postalMaxLength: 10,
  },
  canada: {
    id: 'canada',
    name: 'Canada',
    shortName: 'Canada',
    currency: 'CAD',
    locale: 'en-CA',
    defaultUnit: 'imperial',
    regionMaterial: 1.08,
    regionLabor: 1.1,
    fxToLocal: 1.36,
    postalLabel: 'Postal code',
    postalHint: 'Use the A1A 1A1 format (a space is optional).',
    postalPlaceholder: 'e.g. K1A 0B1',
    postalPattern: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/,
    postalError: 'Enter a valid Canadian postal code, such as K1A 0B1.',
    postalInputMode: 'text',
    postalMaxLength: 8,
  },
  australia: {
    id: 'australia',
    name: 'Australia',
    shortName: 'Australia',
    currency: 'AUD',
    locale: 'en-AU',
    defaultUnit: 'metric',
    regionMaterial: 1.12,
    regionLabor: 1.16,
    fxToLocal: 1.52,
    postalLabel: 'Postcode',
    postalHint: '4-digit Australian postcode.',
    postalPlaceholder: 'e.g. 2000',
    postalPattern: /^\d{4}$/,
    postalError: 'Enter a valid 4-digit Australian postcode, such as 2000.',
    postalInputMode: 'numeric',
    postalMaxLength: 4,
  },
};

export const countryOrder: CountryCode[] = ['usa', 'canada', 'australia'];

export const units: Record<Unit, { label: string; areaLabel: string; short: string; helper: string }> = {
  imperial: {
    label: 'Square feet',
    areaLabel: 'sq ft',
    short: 'ft²',
    helper: 'North American roofing convention',
  },
  metric: {
    label: 'Square metres',
    areaLabel: 'm²',
    short: 'm²',
    helper: 'Metric measurement',
  },
};

export interface MaterialColor {
  id: string;
  name: string;
  hex: string;
}

export interface MaterialProfile {
  id: MaterialId;
  index: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  /** USD per square metre of roof surface. */
  materialRate: number;
  /** USD per square metre of roof surface before pitch, storey and repair factors. */
  laborRate: number;
  allowedFor: PropertyType[];
  colors: MaterialColor[];
  roughness: number;
  metalness: number;
  finishNote: string;
}

export const materials: Record<MaterialId, MaterialProfile> = {
  asphalt: {
    id: 'asphalt',
    index: '1',
    name: 'Asphalt Shingles',
    shortName: 'Asphalt',
    tagline: 'Layered architectural shingle',
    description:
      'Overlapping mineral-granule shingle tabs. A versatile, familiar covering for pitched residential roofs.',
    materialRate: 32,
    laborRate: 38,
    allowedFor: ['residential'],
    colors: [
      { id: 'charcoal', name: 'Charcoal', hex: '#3b3d40' },
      { id: 'weathered-grey', name: 'Weathered Grey', hex: '#77736c' },
      { id: 'brownstone', name: 'Brownstone', hex: '#6b5342' },
      { id: 'slate-blue', name: 'Slate Blue', hex: '#4a5561' },
    ],
    roughness: 0.95,
    metalness: 0.0,
    finishNote: 'Granular tab texture',
  },
  metal: {
    id: 'metal',
    index: '2',
    name: 'Metal Roofing',
    shortName: 'Metal',
    tagline: 'Standing-seam panels',
    description:
      'Crisp concealed-fixing panels with raised seams. Suits contemporary homes and low-slope commercial roofs.',
    materialRate: 62,
    laborRate: 52,
    allowedFor: ['residential', 'commercial'],
    colors: [
      { id: 'charcoal', name: 'Charcoal', hex: '#33383d' },
      { id: 'zinc-grey', name: 'Zinc Grey', hex: '#8b9196' },
      { id: 'forest-green', name: 'Forest Green', hex: '#33483d' },
      { id: 'deep-bronze', name: 'Deep Bronze', hex: '#5a4637' },
    ],
    roughness: 0.42,
    metalness: 0.55,
    finishNote: 'Raised vertical seams',
  },
  tile: {
    id: 'tile',
    index: '3',
    name: 'Tile Roofing',
    shortName: 'Tile',
    tagline: 'Clay barrel tiles',
    description:
      'Profiled clay tiles with deep shadow lines and warm earth tones for traditional and Mediterranean homes.',
    materialRate: 58,
    laborRate: 56,
    allowedFor: ['residential'],
    colors: [
      { id: 'terracotta', name: 'Terracotta', hex: '#b5573a' },
      { id: 'burnt-sienna', name: 'Burnt Sienna', hex: '#9a4a34' },
      { id: 'sand', name: 'Sand', hex: '#c9a37b' },
      { id: 'slate-brown', name: 'Slate Brown', hex: '#6b574c' },
    ],
    roughness: 0.82,
    metalness: 0.02,
    finishNote: 'Barrel tile courses',
  },
  flat: {
    id: 'flat',
    index: '4',
    name: 'Flat Roofing',
    shortName: 'Flat',
    tagline: 'Single-ply membrane',
    description:
      'A continuous membrane roof deck for flat and low-slope commercial buildings. Not applied to pitched house roofs.',
    materialRate: 44,
    laborRate: 40,
    allowedFor: ['commercial'],
    colors: [
      { id: 'light-grey', name: 'Light Grey', hex: '#b9b9b4' },
      { id: 'charcoal', name: 'Charcoal', hex: '#3f4245' },
      { id: 'warm-white', name: 'Warm White', hex: '#dedad0' },
      { id: 'tan', name: 'Tan', hex: '#b79f82' },
    ],
    roughness: 0.9,
    metalness: 0.05,
    finishNote: 'Membrane with welded seams',
  },
  slate: {
    id: 'slate',
    index: '5',
    name: 'Slate Roofing',
    shortName: 'Slate',
    tagline: 'Natural stone courses',
    description:
      'Individually laid natural slate with subtle tonal variation. A refined choice for steep pitches and heritage architecture.',
    materialRate: 96,
    laborRate: 78,
    allowedFor: ['residential'],
    colors: [
      { id: 'blue-grey', name: 'Blue-Grey', hex: '#4a5560' },
      { id: 'charcoal', name: 'Charcoal', hex: '#3a3d42' },
      { id: 'heather-green', name: 'Heather Green', hex: '#4f5a50' },
      { id: 'rustic-brown', name: 'Rustic Brown', hex: '#5b4a41' },
    ],
    roughness: 0.78,
    metalness: 0.04,
    finishNote: 'Overlapping slate courses',
  },
};

export const materialOrder: MaterialId[] = ['asphalt', 'metal', 'tile', 'flat', 'slate'];

export function getAllowedMaterials(propertyType: PropertyType): MaterialProfile[] {
  return materialOrder
    .map((id) => materials[id])
    .filter((material) => material.allowedFor.includes(propertyType));
}

const FALLBACK_COLOR: MaterialColor = { id: 'charcoal', name: 'Charcoal', hex: '#3b3d40' };

export function getDefaultColorId(materialId: MaterialId): string {
  return materials[materialId].colors[0]?.id ?? FALLBACK_COLOR.id;
}

export function getColor(materialId: MaterialId, colorId: string): MaterialColor {
  const material = materials[materialId];
  return (
    material.colors.find((color) => color.id === colorId) ??
    material.colors[0] ??
    FALLBACK_COLOR
  );
}

export interface PitchConfig {
  id: PitchId;
  label: string;
  name: string;
  rise: number;
  degrees: number;
  laborFactor: number;
  description: string;
}

export const pitches: Record<PitchId, PitchConfig> = {
  p3: {
    id: 'p3',
    label: '3:12',
    name: 'Low',
    rise: 3,
    degrees: 14,
    laborFactor: 1.0,
    description: 'Walkable with standard precautions.',
  },
  p6: {
    id: 'p6',
    label: '6:12',
    name: 'Medium',
    rise: 6,
    degrees: 27,
    laborFactor: 1.06,
    description: 'Common residential pitch; staged access.',
  },
  p9: {
    id: 'p9',
    label: '9:12',
    name: 'Steep',
    rise: 9,
    degrees: 37,
    laborFactor: 1.14,
    description: 'Steeper working angle and slower installation.',
  },
  p12: {
    id: 'p12',
    label: '12:12',
    name: 'Very steep',
    rise: 12,
    degrees: 45,
    laborFactor: 1.24,
    description: 'Specialist access and staging required.',
  },
  flat: {
    id: 'flat',
    label: 'Low-slope',
    name: 'Flat / low-slope',
    rise: 0,
    degrees: 2,
    laborFactor: 1.0,
    description: 'Membrane deck with drainage falls — pitch does not apply.',
  },
};

export const residentialPitchOrder: PitchId[] = ['p3', 'p6', 'p9', 'p12'];

export interface RoofShapeConfig {
  id: RoofShape;
  name: string;
  description: string;
  /** Plan-shape and detailing allowance applied on top of the sloped area. */
  planFactor: number;
}

export const roofShapes: Record<RoofShape, RoofShapeConfig> = {
  gable: {
    id: 'gable',
    name: 'Gable',
    description: 'Two sloping planes meeting at a central ridge.',
    planFactor: 1.0,
  },
  hip: {
    id: 'hip',
    name: 'Hip',
    description: 'Slopes on all sides meeting at a ridge — more hips and cutting waste.',
    planFactor: 1.05,
  },
  complex: {
    id: 'complex',
    name: 'Complex',
    description: 'Multiple gables, cross-hips or valleys.',
    planFactor: 1.14,
  },
  flat: {
    id: 'flat',
    name: 'Flat / low-slope',
    description: 'A single low-slope deck with perimeter drainage.',
    planFactor: 1.0,
  },
};

export function getRoofShapeOrder(propertyType: PropertyType): RoofShape[] {
  return propertyType === 'residential' ? ['gable', 'hip', 'complex'] : ['flat'];
}

export const storiesOptions = [
  { value: 1, label: '1 storey', factor: 1.0 },
  { value: 2, label: '2 storeys', factor: 1.07 },
  { value: 3, label: '3 storeys', factor: 1.14 },
  { value: 4, label: '4 or more', factor: 1.22 },
] as const;

export function getStoriesFactor(stories: number): number {
  const match = storiesOptions.find((option) => option.value === stories);
  return match ? match.factor : 1.0;
}

export interface IssueConfig {
  id: IssueId;
  label: string;
  description: string;
}

export const issueOptions: IssueConfig[] = [
  {
    id: 'missing',
    label: 'Missing or damaged shingles / covering',
    description: 'Slipped, cracked, torn or absent pieces of the roof covering.',
  },
  {
    id: 'leaks',
    label: 'Leaks or damp patches inside',
    description: 'Water staining, drips or damp showing on the interior.',
  },
  {
    id: 'cracks',
    label: 'Visible cracks or blisters',
    description: 'Cracks, splits, blisters or open seams in the covering or flashings.',
  },
  {
    id: 'pooling',
    label: 'Water pooling or poor drainage',
    description: 'Standing water, blocked outlets or gutters that overflow.',
  },
  {
    id: 'storm',
    label: 'Storm damage',
    description: 'Wind uplift, hail marks or debris impact from a recent storm.',
  },
];

export interface ExistingMaterialOption {
  id: ExistingMaterial;
  label: string;
}

export const existingMaterialOptions: ExistingMaterialOption[] = [
  { id: 'asphalt', label: 'Asphalt shingles' },
  { id: 'metal', label: 'Metal roofing' },
  { id: 'tile', label: 'Tile roofing' },
  { id: 'flat', label: 'Flat roofing / membrane' },
  { id: 'slate', label: 'Slate roofing' },
  { id: 'none', label: 'None — new build' },
  { id: 'unsure', label: 'Not sure' },
];

export interface ProjectTypeConfig {
  id: ProjectType;
  name: string;
  description: string;
  scopeNote: string;
}

export const projectTypes: ProjectTypeConfig[] = [
  {
    id: 'repair',
    name: 'Repair',
    description: 'Localized work to fix damage, leaks or a failing section.',
    scopeNote:
      'Repair estimates price a localized intervention — 15% of the roof area, with a 6 m² minimum and 40 m² maximum — plus a repair labor premium and mobilization.',
  },
  {
    id: 'replacement',
    name: 'Replacement',
    description: 'Strip the existing roof and install a complete new system.',
    scopeNote:
      'Replacement estimates price the full roof surface, with optional tear-off, underlayment, flashing, ventilation and gutters.',
  },
  {
    id: 'new',
    name: 'New installation',
    description: 'A new roof for a new building or extension, with no tear-off.',
    scopeNote:
      'New-installation estimates price the full roof surface with no removal line. Condition allowances do not apply.',
  },
];

export interface OptionDefinition {
  id: OptionId;
  label: string;
  description: string;
  defaultChecked: boolean;
}

export function getOptionDefinitions(
  propertyType: PropertyType,
  projectType: ProjectType,
): OptionDefinition[] {
  const residential = propertyType === 'residential';

  if (projectType === 'repair') {
    return [
      {
        id: 'flashing',
        label: residential ? 'Flashing repair' : 'Flashing & penetration repair',
        description: residential
          ? 'Re-seal or replace failed flashings around one junction or penetration.'
          : 'Re-seal or replace failed flashings around one rooftop penetration.',
        defaultChecked: true,
      },
      {
        id: 'gutters',
        label: residential ? 'Gutter repair' : 'Gutter & drainage repair',
        description: residential
          ? 'Re-seat, re-seal or patch one gutter run.'
          : 'Clear, re-seal or repair roof drainage outlets and gutters.',
        defaultChecked: false,
      },
    ];
  }

  const list: OptionDefinition[] = [];

  if (projectType === 'replacement') {
    list.push({
      id: 'removal',
      label: residential ? 'Removal & disposal' : 'Tear-off & disposal',
      description: residential
        ? 'Strip the existing covering and dispose of old materials.'
        : 'Remove the existing roof assembly and dispose of old materials.',
      defaultChecked: true,
    });
  }

  list.push({
    id: 'underlayment',
    label: residential ? 'Underlayment' : 'Cover board & underlayment',
    description: residential
      ? 'Synthetic underlayment across the full roof deck.'
      : 'Cover board and membrane underlayment across the roof deck.',
    defaultChecked: true,
  });

  list.push({
    id: 'flashing',
    label: residential ? 'Flashing' : 'Flashing & edge metal',
    description: residential
      ? 'New flashings at walls, chimneys, valleys and penetrations.'
      : 'New flashings, counter-flashings, copings and edge metal.',
    defaultChecked: true,
  });

  if (residential) {
    list.push({
      id: 'ventilation',
      label: 'Ventilation',
      description: 'Balanced intake and ridge ventilation for the roof space.',
      defaultChecked: true,
    });
  }

  list.push({
    id: 'gutters',
    label: residential ? 'Gutters' : 'Gutters & drainage',
    description: residential
      ? 'New gutters and downpipes around the roof perimeter.'
      : 'New gutters, outlets and drainage connections.',
    defaultChecked: false,
  });

  return list;
}

export function getDefaultOptions(
  propertyType: PropertyType,
  projectType: ProjectType,
): Record<OptionId, boolean> {
  const base: Record<OptionId, boolean> = {
    removal: false,
    underlayment: false,
    flashing: false,
    ventilation: false,
    gutters: false,
  };
  for (const option of getOptionDefinitions(propertyType, projectType)) {
    base[option.id] = option.defaultChecked;
  }
  return base;
}

export interface AdditionalWorkItem {
  id: string;
  label: string;
  description: string;
  priceUsd: number;
  propertyTypes: PropertyType[];
  projectTypes: ProjectType[];
}

export const additionalWorkItems: AdditionalWorkItem[] = [
  {
    id: 'skylight-flashing',
    label: 'Skylight flashing',
    description: 'Flashing kit and weatherproofing around one skylight.',
    priceUsd: 650,
    propertyTypes: ['residential'],
    projectTypes: ['replacement', 'repair'],
  },
  {
    id: 'chimney-flashing',
    label: 'Chimney flashing',
    description: 'Replace or repair flashing around one chimney.',
    priceUsd: 780,
    propertyTypes: ['residential'],
    projectTypes: ['replacement', 'repair'],
  },
  {
    id: 'decking-repair',
    label: 'Decking repair allowance',
    description: 'Allowance for replacing up to 10 m² of damaged roof decking.',
    priceUsd: 1400,
    propertyTypes: ['residential', 'commercial'],
    projectTypes: ['replacement'],
  },
  {
    id: 'gutter-guards',
    label: 'Gutter guards',
    description: 'Leaf guard fitted to the full gutter run.',
    priceUsd: 900,
    propertyTypes: ['residential'],
    projectTypes: ['replacement', 'new'],
  },
  {
    id: 'roof-hatch',
    label: 'Roof hatch & access',
    description: 'New roof access hatch for safe maintenance access.',
    priceUsd: 1900,
    propertyTypes: ['commercial'],
    projectTypes: ['replacement', 'new'],
  },
  {
    id: 'skylight-replacement',
    label: 'Skylight replacement',
    description: 'Replace one existing skylight unit and its flashing.',
    priceUsd: 1500,
    propertyTypes: ['commercial'],
    projectTypes: ['replacement', 'repair'],
  },
  {
    id: 'drainage-upgrade',
    label: 'Drain & scupper upgrade',
    description: 'Upgrade two roof drains or scuppers.',
    priceUsd: 2200,
    propertyTypes: ['commercial'],
    projectTypes: ['replacement', 'repair'],
  },
  {
    id: 'walkway-anchors',
    label: 'Walkway pads & roof anchors',
    description: 'Protective walkway pads and two fall-protection anchors.',
    priceUsd: 1300,
    propertyTypes: ['commercial'],
    projectTypes: ['replacement', 'new'],
  },
];

export function getAdditionalWork(
  propertyType: PropertyType,
  projectType: ProjectType,
): AdditionalWorkItem[] {
  return additionalWorkItems.filter(
    (item) =>
      item.propertyTypes.includes(propertyType) && item.projectTypes.includes(projectType),
  );
}

export const ageBands = [
  { label: '0–5 years', min: 0, max: 5 },
  { label: '6–10 years', min: 6, max: 10 },
  { label: '11–20 years', min: 11, max: 20 },
  { label: 'Over 20 years', min: 21, max: 100 },
] as const;

export const RI_STORAGE_KEY = 'skyline-ri-summary';
export const RI_DISCLAIMER =
  'Illustrative planning estimate only — not a contractor quote, inspection or professional advice. Actual costs vary with site conditions, access, local code, material availability and contractor pricing.';
