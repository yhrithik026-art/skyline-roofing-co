export type IconName =
  | 'arrowRight'
  | 'arrowUpRight'
  | 'arrowUp'
  | 'menu'
  | 'close'
  | 'check'
  | 'roof'
  | 'cube'
  | 'estimate'
  | 'layers'
  | 'upload'
  | 'trash'
  | 'rotateLeft'
  | 'rotateRight'
  | 'zoomIn'
  | 'zoomOut'
  | 'reset'
  | 'chevronLeft'
  | 'chevronRight'
  | 'info'
  | 'alert'
  | 'home'
  | 'building'
  | 'mail'
  | 'pin'
  | 'copy';

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

const paths: Record<IconName, string[]> = {
  arrowRight: ['M4 12h15', 'M13 6l6 6-6 6'],
  arrowUpRight: ['M7 17 17 7', 'M8 7h9v9'],
  arrowUp: ['M12 19V5', 'M6 11l6-6 6 6'],
  menu: ['M4 8.5h16', 'M4 15.5h16'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  check: ['M5 12.5l4.2 4.2L19 7'],
  roof: ['M3 12.5 12 4l9 8.5', 'M5.75 10.75V20h12.5v-9.25', 'M10 20v-5h4v5'],
  cube: ['M12 3 21 8v8l-9 5-9-5V8l9-5Z', 'M3 8l9 5 9-5', 'M12 13v8'],
  estimate: ['M6 3.5h12v17H6z', 'M9 8h6', 'M9 12h1.5', 'M13.5 12H15', 'M9 16h1.5', 'M13.5 16H15'],
  layers: ['M12 3 3 8l9 5 9-5-9-5Z', 'M3 12.5l9 5 9-5', 'M3 17l9 5 9-5'],
  upload: ['M12 16V4', 'M7 9l5-5 5 5', 'M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6.5 7l1 13h9l1-13', 'M10 11v5', 'M14 11v5'],
  rotateLeft: ['M4 10a8 8 0 1 1 2.3 6.3', 'M4 5v5h5'],
  rotateRight: ['M20 10a8 8 0 1 0-2.3 6.3', 'M20 5v5h-5'],
  zoomIn: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'M21 21l-4.3-4.3', 'M8 11h6', 'M11 8v6'],
  zoomOut: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'M21 21l-4.3-4.3', 'M8 11h6'],
  reset: [
    'M12 2v4',
    'M12 18v4',
    'M2 12h4',
    'M18 12h4',
    'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  ],
  chevronLeft: ['M15 5l-7 7 7 7'],
  chevronRight: ['M9 5l7 7-7 7'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5', 'M12 8h.01'],
  alert: ['M12 3 2.5 20h19L12 3Z', 'M12 9v5', 'M12 17h.01'],
  home: ['M3 11.5 12 4l9 7.5', 'M5.5 10v10h13V10', 'M10 20v-5h4v5'],
  building: ['M4 21V5h10v16', 'M14 9h6v12', 'M8 9h2', 'M8 13h2', 'M8 17h2', 'M17 13h.01', 'M17 17h.01', 'M2 21h20'],
  mail: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
  pin: ['M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'],
  copy: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
};

export function Icon({ name, size = 18, strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
