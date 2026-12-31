import { principles } from '../../data/home';
import { ButtonLink } from '../ui/Button';
import { ResponsiveImage } from '../ui/ResponsiveImage';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';
import styles from './AboutPreview.module.css';

export function AboutPreview() {
  return (
    <section className={styles.section} id="about" aria-labelledby="about-title">
      <div className={`container ${styles.grid}`}>
        <Reveal className={styles.visual} delay={60}>
          <figure>
            <div className={styles.media}>
              <ResponsiveImage
                base="about-craft"
                widths={[640, 960, 1280]}
                width={1280}
                height={1600}
                sizes="(max-width: 900px) 94vw, (max-width: 1200px) 42vw, 480px"
                alt="Roofing craftsperson working across a roof of terracotta tiles laid over timber battens"
                className={styles.image}
              />
            </div>
            <figcaption className={styles.caption}>
              <span className={styles.captionIndex}>04 / Craft</span>
              <span className={styles.captionText}>
                Every roof is a sequence of small decisions.
              </span>
            </figcaption>
          </figure>
        </Reveal>

        <div className={styles.content}>
          <Reveal delay={100}>
            <SectionIntro
              stacked
              eyebrow="04 — About Skyline"
              titleId="about-title"
              title={
                <>
                  First impressions
                  <br />
                  start overhead<span className="accent">.</span>
                </>
              }
              lede={
                <>
                  <p>
                    Skyline Roofing Co. is a design-led residential and commercial roofing
                    company. We believe a roof should do more than keep the weather out — it
                    should sharpen the architecture and quietly perform for years.
                  </p>
                  <p>
                    From private homes to commercial properties, our work is built on careful
                    planning, honest material choices and clear communication across the USA,
                    Canada and Australia.
                  </p>
                </>
              }
            />
          </Reveal>

          <Reveal delay={150}>
            <ul className={styles.principles} aria-label="How we work">
              {principles.map((principle) => (
                <li key={principle.index} className={styles.principle}>
                  <span className={styles.principleIndex} aria-hidden="true">
                    {principle.index}
                  </span>
                  <div>
                    <h3 className={styles.principleTitle}>{principle.title}</h3>
                    <p className={styles.principleText}>{principle.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={190}>
            <div className={styles.actions}>
              <ButtonLink to="/about" variant="outlineDark" size="md">
                More about Skyline
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
