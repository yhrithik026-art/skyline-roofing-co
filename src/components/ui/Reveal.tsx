import type { ReactNode } from 'react';
import { useReveal } from '../../lib/useReveal';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useReveal<HTMLDivElement>(delay);

  return (
    <div ref={ref} className={className} data-reveal="pending">
      {children}
    </div>
  );
}
