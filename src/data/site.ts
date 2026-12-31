export const site = {
  name: 'Skyline Roofing Co.',
  tagline: 'A higher standard. Overhead.',
  description:
    'Skyline Roofing Co. delivers design-led residential and commercial roofing across the USA, Canada, and Australia. Explore our services and projects, or use Roof Intelligence to assess your roof, explore materials in 3D and build an illustrative cost estimate.',
  markets: ['USA', 'Canada', 'Australia'],
  marketsLine: 'USA · Canada · Australia',
  demoNote: 'Fictional demo brand',
  url: 'https://skyline-roofing.example',
} as const;

export interface NavItem {
  label: string;
  to: string;
}

export const primaryNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'About', to: '/about' },
  { label: 'Roof Intelligence', to: '/roof-intelligence' },
  { label: 'Contact', to: '/contact' },
];

export const footerServices: NavItem[] = [
  { label: 'Residential Roofing', to: '/services#residential' },
  { label: 'Commercial Roofing', to: '/services#commercial' },
  { label: 'All Services', to: '/services' },
  { label: 'Get a Quote', to: '/contact' },
];
