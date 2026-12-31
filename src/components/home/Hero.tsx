import { ButtonLink } from '../ui/Button';
import styles from './Hero.module.css';

const facts = [
  { label: 'Focus', value: 'Residential & Commercial' },
  { label: 'Markets', value: 'USA · Canada · Australia' },
  { label: 'Approach', value: 'Design-led. Detail-driven.' },
];

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.media}>
        <picture>
          <source
            media="(min-width: 768px)"
            type="image/webp"
            srcSet="/images/hero-desktop-1600.webp 1600w, /images/hero-desktop-2400.webp 2400w"
            sizes="100vw"
          />
          <source
            media="(max-width: 767px)"
            type="image/webp"
            srcSet="/images/hero-mobile-720.webp 720w, /images/hero-mobile-1080.webp 1080w"
            sizes="100vw"
          />
          <img
            src="/images/hero-desktop-1600.webp"
            width={1600}
            height={900}
            alt="Contemporary timber and glass home with a sharply pitched dark roof, framed by trees under a blue sky"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
      <div className={styles.scrim} aria-hidden="true" />

      <div className={`container ${styles.frame}`}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Residential &amp; Commercial Roofing</p>
          <h1 id="hero-title" className={styles.title}>
            A higher standard.
            <br />
            <span className={styles.overhead}>Overhead.</span>
          </h1>
          <p className={styles.lede}>
            Design-led roofing for homes and commercial properties across the USA, Canada and
            Australia. Engineered to perform. Detailed to belong.
          </p>
          <div className={styles.actions}>
            <ButtonLink to="/contact" variant="primary" size="lg">
              Get a Quote
            </ButtonLink>
            <ButtonLink to="/services" variant="ghostLight" size="lg" icon="arrowRight">
              Explore Our Services
            </ButtonLink>
          </div>
        </div>

        <dl className={styles.rail} aria-label="Skyline Roofing Co. at a glance">
          {facts.map((fact) => (
            <div key={fact.label} className={styles.railItem}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
