import { useEffect, useRef } from 'react';

/**
 * Adds a subtle, one-time reveal when an element scrolls into view.
 * Under prefers-reduced-motion the element is shown immediately by CSS,
 * and we mark it visible so no transform or opacity transition runs.
 */
export function useReveal<T extends HTMLElement>(delay = 0) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    node.style.setProperty('--reveal-delay', `${delay}ms`);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      node.dataset.reveal = 'visible';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target instanceof HTMLElement) {
            entry.target.dataset.reveal = 'visible';
          }
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -4% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [delay]);

  return ref;
}
