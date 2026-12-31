import type { ReactNode } from 'react';
import { ResponsiveImage } from '../ui/ResponsiveImage';
import styles from './PageHero.module.css';

export interface PageHeroHighlight {
  label: string;
  value: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  lede: string;
  image: {
    base: string;
    widths: number[];
    width: number;
    height: number;
    sizes: string;
    alt: string;
  };
  actions?: ReactNode;
  highlights?: PageHeroHighlight[];
  caption?: string;
  titleId?: string;
}

export function PageHero({
  eyebrow,
  title,
  lede,
  image,
  actions,
  highlights,
  caption,
  titleId = 'page-title',
}: PageHeroProps) {
  return (
    <section className={styles.hero} aria-labelledby={titleId}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <h1 id={titleId} className={styles.title}>
              {title}
            </h1>
            <p className={styles.lede}>{lede}</p>
            {actions ? <div className={styles.actions}>{actions}</div> : null}
          </div>

          <figure className={styles.figure}>
            <div className={styles.frame}>
              <div className={styles.media}>
                <ResponsiveImage
                  base={image.base}
                  widths={image.widths}
                  width={image.width}
                  height={image.height}
                  sizes={image.sizes}
                  alt={image.alt}
                  className={styles.image}
                  loading="eager"
                  fetchPriority="high"
                />
              </div>
            </div>
            {caption ? (
              <figcaption className={styles.caption}>
                <span className={styles.captionDot} aria-hidden="true" />
                <span>{caption}</span>
              </figcaption>
            ) : null}
          </figure>
        </div>

        {highlights && highlights.length > 0 ? (
          <dl className={styles.rail}>
            {highlights.map((item) => (
              <div key={item.label} className={styles.railItem}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}
