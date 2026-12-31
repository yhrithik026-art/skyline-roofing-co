export interface AboutValue {
  index: string;
  title: string;
  description: string;
}

export const craftPrinciples: AboutValue[] = [
  {
    index: '01',
    title: 'Material honesty',
    description:
      'Every material is chosen for how it performs and how it looks — not for a trend. Shingle, metal, tile, flat membrane and slate each have a right place on the right building.',
  },
  {
    index: '02',
    title: 'Detail before decoration',
    description:
      'The character of a roof lives in its junctions: ridges, hips, valleys, eaves, verges and flashings. We resolve those details before thinking about finishes.',
  },
  {
    index: '03',
    title: 'Weather-tight by design',
    description:
      'Layers work together. Underlayment, flashing, ventilation and drainage are planned as one assembly, because a roof is only as good as its weakest transition.',
  },
  {
    index: '04',
    title: 'Clean, sequenced sites',
    description:
      'Good roofing is organised roofing. Materials arrive in the right order, working areas stay tidy and the property is treated with care from first day to last.',
  },
];

export const customerApproach: AboutValue[] = [
  {
    index: '01',
    title: 'Listen first',
    description:
      'We start with what you have noticed, what you want from the roof and what matters most — budget, appearance, timing or peace of mind.',
  },
  {
    index: '02',
    title: 'Explain options plainly',
    description:
      'Trade-offs are set out in everyday language: what each material does well, where the costs sit and what can reasonably be left for later.',
  },
  {
    index: '03',
    title: 'Agree the scope in writing',
    description:
      'Before work begins, the agreed scope, material selections and sequence are documented so everyone is working from the same plan.',
  },
  {
    index: '04',
    title: 'Keep communication direct',
    description:
      'One clear point of contact, honest updates when site conditions change, and a proper conversation at completion.',
  },
];

export const focusAreas = [
  {
    id: 'residential',
    index: '01',
    title: 'Residential roofing',
    description:
      'Replacements, new installations, repairs and maintenance for private homes — detailed to suit the architecture and the way the house sits in its surroundings.',
    points: ['Roof replacement', 'New roof installation', 'Repairs & storm work', 'Maintenance planning'],
    to: '/services#residential',
    linkLabel: 'Explore residential roofing',
  },
  {
    id: 'commercial',
    index: '02',
    title: 'Commercial roofing',
    description:
      'Flat and low-slope membrane systems, architectural metal, replacement, repairs and drainage planning for commercial properties and occupied sites.',
    points: ['Flat & low-slope systems', 'Replacement & repairs', 'Waterproofing & drainage', 'Maintenance planning'],
    to: '/services#commercial',
    linkLabel: 'Explore commercial roofing',
  },
];
