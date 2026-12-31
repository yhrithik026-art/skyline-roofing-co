import { PageCta } from '../components/pages/PageCta';
import { PageHero } from '../components/pages/PageHero';
import { ProcessTimeline } from '../components/pages/ProcessTimeline';
import { ArrowLink } from '../components/ui/ArrowLink';
import { ButtonLink } from '../components/ui/Button';
import { ResponsiveImage } from '../components/ui/ResponsiveImage';
import { Reveal } from '../components/ui/Reveal';
import { SectionIntro } from '../components/ui/SectionIntro';
import { craftPrinciples, customerApproach, focusAreas } from '../data/about';
import { principles } from '../data/home';
import { roofingProcess } from '../data/services';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './AboutPage.module.css';

const focusImages = {
  residential: {
    base: 'service-residential',
    widths: [800, 1400],
    width: 1400,
    height: 875,
    sizes: '(max-width: 900px) 94vw, 46vw',
    alt: 'Contemporary timber-clad home with a dark standing-seam roof surrounded by mature trees',
  },
  commercial: {
    base: 'service-commercial',
    widths: [800, 1400],
    width: 1400,
    height: 875,
    sizes: '(max-width: 900px) 94vw, 46vw',
    alt: 'Angular contemporary commercial building with a faceted metal roof against a bright sky',
  },
} as const;

export default function AboutPage() {
  usePageMeta({
    title: 'About — Our Philosophy, Craft & Process | Skyline Roofing Co.',
    description:
      'Learn how Skyline Roofing Co. approaches residential and commercial roofing: design-led thinking, craftsmanship principles, a customer-first approach and a clear five-step roofing process.',
    path: '/about',
  });

  return (
    <>
      <PageHero
        eyebrow="About — Skyline Roofing Co."
        title={
          <>
            Roofing is a craft.
            <br />
            We treat it that way<span className="accent">.</span>
          </>
        }
        lede="Skyline Roofing Co. is a design-led roofing brand for homes and commercial buildings across the USA, Canada and Australia. We believe the roof deserves as much care as the architecture beneath it."
        image={{
          base: 'about-hero',
          widths: [960, 1600],
          width: 1600,
          height: 1000,
          sizes: '(max-width: 900px) 94vw, 46vw',
          alt: 'Roofing craftsperson kneeling to hand-fit grey slate tiles on a pitched roof',
        }}
        caption="Representative photography — hand-fitting slate on a pitched roof."
        actions={
          <>
            <ButtonLink to="/contact" variant="primary" size="lg">
              Start a conversation
            </ButtonLink>
            <ButtonLink to="/services" variant="outlineDark" size="lg">
              Explore services
            </ButtonLink>
          </>
        }
        highlights={[
          { label: 'Focus', value: 'Residential & Commercial Roofing' },
          { label: 'Markets', value: 'USA · Canada · Australia' },
          { label: 'Approach', value: 'Design-led · Detail-first' },
        ]}
      />

      {/* 01 — Philosophy */}
      <section className={styles.philosophy} aria-labelledby="philosophy-title">
        <div className="container">
          <div className={styles.philosophyGrid}>
            <Reveal className={styles.philosophyCopy}>
              <p className={styles.eyebrow}>01 — Our philosophy</p>
              <h2 id="philosophy-title" className={styles.sectionTitle}>
                First impressions start overhead<span className="accent">.</span>
              </h2>
              <p className={styles.leadText}>
                A roof should do more than keep the weather out. It should sharpen the
                architecture, handle everything the sky sends its way and quietly perform for
                years.
              </p>
              <p className={styles.bodyText}>
                Skyline Roofing Co. exists to bring the same design rigour to roofing that good
                architecture brings to a building. Whether it shelters a family home or a busy
                commercial property, every roof starts the same way: understand the building
                first, then detail the roof to suit it.
              </p>
              <p className={styles.bodyText}>
                That means honest material choices, resolved junctions, clear scope and careful
                workmanship across the USA, Canada and Australia — adapted to regional climate,
                building practice and the people who use the space.
              </p>
              <blockquote className={styles.statement}>
                “The best roof is the one you stop noticing — because it simply works.”
              </blockquote>
            </Reveal>

            <Reveal className={styles.principlesWrap} delay={90}>
              <p className={styles.principlesLabel}>What guides every project</p>
              <ul className={styles.principles} aria-label="Skyline guiding principles">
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
          </div>
        </div>
      </section>

      {/* 02 — Residential & commercial focus */}
      <section className={styles.focus} aria-labelledby="focus-title">
        <div className="container">
          <Reveal>
            <SectionIntro
              eyebrow="02 — Where we focus"
              titleId="focus-title"
              title={
                <>
                  Two disciplines.
                  <br />
                  One standard<span className="accent">.</span>
                </>
              }
              lede="Residential care and commercial rigour come from the same place: considered detailing, honest materials and careful execution. The scale changes; the standard does not."
            />
          </Reveal>

          <div className={styles.focusGrid}>
            {focusAreas.map((area, index) => {
              const image = focusImages[area.id as keyof typeof focusImages];
              return (
                <Reveal key={area.id} className={styles.focusCardWrap} delay={index * 90}>
                  <article className={styles.focusCard} aria-labelledby={`focus-${area.id}`}>
                    <div className={styles.focusMedia}>
                      <ResponsiveImage
                        base={image.base}
                        widths={image.widths}
                        width={image.width}
                        height={image.height}
                        sizes={image.sizes}
                        alt={image.alt}
                        className={styles.focusImage}
                      />
                      <span className={styles.focusBadge}>
                        <span aria-hidden="true">{area.index}</span>
                        {area.id === 'residential' ? 'Homes' : 'Commercial'}
                      </span>
                    </div>
                    <div className={styles.focusBody}>
                      <h3 id={`focus-${area.id}`} className={styles.focusTitle}>
                        {area.title}
                      </h3>
                      <p className={styles.focusText}>{area.description}</p>
                      <ul className={styles.focusPoints}>
                        {area.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                      <ArrowLink to={area.to} className={styles.focusLink}>
                        {area.linkLabel}
                      </ArrowLink>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 — Craft & quality */}
      <section className={styles.craft} aria-labelledby="craft-title">
        <div className="container">
          <Reveal>
            <SectionIntro
              inverse
              eyebrow="03 — Craft & quality"
              titleId="craft-title"
              title={
                <>
                  Quality is a sequence
                  <br />
                  of small decisions<span className="accent">.</span>
                </>
              }
              lede="Craftsmanship on a roof is rarely about one dramatic gesture. It is the accumulation of straight lines, sound junctions, consistent overlaps and a site left in good order."
            />
          </Reveal>

          <div className={styles.craftGrid}>
            {craftPrinciples.map((principle, index) => (
              <Reveal key={principle.index} className={styles.craftItem} delay={(index % 2) * 80}>
                <span className={styles.craftIndex} aria-hidden="true">
                  {principle.index}
                </span>
                <div>
                  <h3 className={styles.craftTitle}>{principle.title}</h3>
                  <p className={styles.craftText}>{principle.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 — Customer-first approach */}
      <section className={styles.approach} aria-labelledby="approach-title">
        <div className="container">
          <Reveal>
            <SectionIntro
              eyebrow="04 — Working with us"
              titleId="approach-title"
              title={
                <>
                  Clear, considered,
                  <br />
                  on your side<span className="accent">.</span>
                </>
              }
              lede="A roofing project touches your home or business, your routine and your budget. Our customer-first approach is simple: listen properly, explain clearly and do what we said we would do."
            />
          </Reveal>

          <div className={styles.approachList}>
            {customerApproach.map((item, index) => (
              <Reveal key={item.index} className={styles.approachItem} delay={(index % 2) * 70}>
                <span className={styles.approachIndex} aria-hidden="true">
                  {item.index}
                </span>
                <div>
                  <h3 className={styles.approachTitle}>{item.title}</h3>
                  <p className={styles.approachText}>{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className={styles.approachActions}>
              <ButtonLink to="/contact" variant="dark" size="md">
                Ask us a question
              </ButtonLink>
              <ArrowLink to="/roof-intelligence">Try Roof Intelligence</ArrowLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 05 — Roofing process */}
      <section className={styles.process} aria-labelledby="about-process-title">
        <div className="container">
          <Reveal>
            <SectionIntro
              eyebrow="05 — Our roofing process"
              titleId="about-process-title"
              title={
                <>
                  From first conversation
                  <br />
                  to final inspection<span className="accent">.</span>
                </>
              }
              lede="Five clear stages, whether the project is a residential repair or a full commercial replacement."
            />
          </Reveal>
          <Reveal delay={80}>
            <ProcessTimeline steps={roofingProcess} label="Skyline roofing process" />
          </Reveal>
        </div>
      </section>

      <PageCta
        eyebrow="06 — Start a conversation"
        titleId="about-cta-title"
        title={
          <>
            Let’s talk about what’s
            <br />
            above your head<span className="accent">.</span>
          </>
        }
        lede="Whether you are planning a replacement, weighing up materials or dealing with a leak, tell us what you are working with and we’ll help you take the next step."
        primary={{ to: '/contact', label: 'Get a Quote' }}
        secondary={{ to: '/services', label: 'Explore Services' }}
        note="Skyline Roofing Co. is a fictional demo brand. No real appointments, quotes or certifications are offered."
      />
    </>
  );
}
