import { useEffect } from 'react';
import { site } from '../data/site';

interface PageMeta {
  title: string;
  description: string;
  noindex?: boolean;
  /** Route path beginning with "/" — used for canonical and og:url. */
  path?: string;
}

function setMeta(selector: string, value: string) {
  const element = document.head.querySelector<HTMLMetaElement>(selector);
  if (element) element.setAttribute('content', value);
}

function setCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
}

export function usePageMeta({ title, description, noindex = false, path }: PageMeta) {
  useEffect(() => {
    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[name="robots"]', noindex ? 'noindex, follow' : 'index, follow');
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);

    if (path) {
      const url = `${site.url}${path === '/' ? '/' : path}`;
      setCanonical(url);
      setMeta('meta[property="og:url"]', url);
    }
  }, [title, description, noindex, path]);
}
