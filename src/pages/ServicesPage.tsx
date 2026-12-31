import { PageCta } from '../components/pages/PageCta';
import { PageHero } from '../components/pages/PageHero';
import { ProcessTimeline } from '../components/pages/ProcessTimeline';
import { ArrowLink } from '../components/ui/ArrowLink';
import { ButtonLink } from '../components/ui/Button';
import { ResponsiveImage } from '../components/ui/ResponsiveImage';
import { Reveal } from '../components/ui/Reveal';
import { SectionIntro } from '../components/ui/SectionIntro';
import { roofingMaterials, roofingProcess, serviceDetails } from '../data/services';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './ServicesPage.module.css';

export default function ServicesPage() {
  usePageMeta({
    title: 'Roofing Services — Residential, Commercial & Materials | Skyline Roofing Co.',
    description:
      'Explore Skyline Roofing Co. services: residential roof replacement, installation, repairs and maintenance; commercial flat roofing, waterproofing and drainage; and five roofing material systems.',
    path: '/services',
  });

  return (
    <>
      <PageHero
        eyebrow="Services — What we do"
        title={
          <>
            Roofing, considered from the ridge down<span className="accent">.</span>
          </>
        }
        lede="Design-led residential and commercial roofing across the USA, Canada and Australia — from full replacements and new installations to repairs, maintenance and material planning."
        image={{
          base: 'services-hero',
          widths: [960, 1600],
          width: 1600,
          height: 900,
          sizes: '(max-width: 900px) 94vw, 46vw',
          alt: 'Modern white and glass villa with a clean-lined roof canopy, stone walls and a courtyard pool',
        }}
        caption="Representative photography — a contemporary villa with a clean-lined roof canopy."
        actions={
          <>
            <ButtonLink to="/contact" variant="primary" size="lg">
              Get a Quote
            </ButtonLink>
            <ButtonLink to="/roof-intelligence" variant="outlineDark" size="lg">
              Explore Roof Intelligence
            </ButtonLink>
          </>
        }
        highlights={[
          { label: 'Property types', value: 'Residential & Commercial' },
          { label: 'Markets', value: 'USA · Canada · Australia' },
          { label: 'Material systems', value: 'Shingle · Metal · Tile · Flat · Slate' },
        ]}
      />

      <div className={styles.services}>
        {serviceDetails.map((service, index) => (
          <section
            key={service.id}
            id={service.id}
            className={`${styles.service} ${index % 2 === 1 ? styles.serviceAlt : ''}`}
            aria-labelledby={`${service.id}-title`}
          >
            <div className="container">
              <div className={styles.serviceGrid}>
                <Reveal className={styles.serviceCopy} delay={40}>
                  <p className={styles.eyebrow}>
                    <span className={styles.eyebrowIndex}>{service.index}</span>
                    {service.eyebrow}
                  </p>
                  <h2 id={`${service.id}-title`} className={styles.serviceTitle}>
                    {service.title}
                  </h2>
                  <p className={styles.serviceLede}>{service.lede}</p>
                  <p className={styles.serviceBody}>{service.body}</p>

                  <ul className={styles.capabilities} aria-label={`${service.eyebrow} capabilities`}>
                    {service.capabilities.map((capability) => (
                      <li key={capability.title} className={styles.capability}>
                        <span className={styles.capabilityMark} aria-hidden="true" />
                        <h3 className={styles.capabilityTitle}>{capability.title}</h3>
                        <p className={styles.capabilityText}>{capability.description}</p>
                      </li>
                    ))}
                  </ul>

                  <div className={styles.materialTags}>
                    <span className={styles.materialTagsLabel}>Material options</span>
                    <ul>
                      {service.materials.map((material) => (
                        <li key={material}>{material}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.serviceActions}>
                    <ButtonLink to="/contact" variant="dark" size="md">
                      {service.ctaLabel}
                    </ButtonLink>
                    <ArrowLink to="/roof-intelligence">Estimate this roof</ArrowLink>
                  </div>
                </Reveal>

                <Reveal className={styles.serviceVisual} delay={110}>
                  <figure>
                    <div className={styles.serviceMedia}>
                      <ResponsiveImage
                        base={service.imageBase}
                        widths={service.imageWidths}
                        width={service.imageWidth}
                        height={service.imageHeight}
                        sizes={service.sizes}
                        alt={service.alt}
                        className={styles.serviceImage}
                      />
                      <span className={styles.serviceBadge}>
                        <span aria-hidden="true">{service.index}</span>
                        {service.id === 'residential' ? 'Residential' : 'Commercial'}
                      </span>
                    </div>
                    <figcaption className={styles.serviceCaption}>
                      {service.id === 'residential'
                        ? 'Pitched roofs, considered details — shingle, metal, tile and slate systems.'
                        : 'Low-slope performance — membrane, metal, waterproofing and drainage.'}
                    </figcaption>
                  </figure>
                </Reveal>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className={styles.materials} id="materials" aria-labelledby="materials-title">
        <div className="container">
          <Reveal>
            <SectionIntro
              eyebrow="03 — Roofing materials"
              titleId="materials-title"
              title={
                <>
                  Five systems.
                  <br />
                  One considered choice<span className="accent">.</span>
                </>
              }
              lede="Material choice shapes how a roof looks, how it sheds water and how it ages. These are the five families we work with — each with a distinct character and a right place on the right building."
            />
          </Reveal>

          <div className={styles.materialGrid}>
            {roofingMaterials.map((material, index) => (
              <Reveal
                key={material.id}
                className={styles.materialCardWrap}
                delay={(index % 3) * 70}
              >
                <article className={styles.materialCard} aria-labelledby={`material-${material.id}`}>
                  <div className={styles.materialMedia}>
                    <ResponsiveImage
                      base={material.imageBase}
                      widths={material.imageWidths}
                      width={material.imageWidth}
                      height={material.imageHeight}
                      sizes={material.sizes}
                      alt={material.alt}
                      className={styles.materialImage}
                    />
                    <span className={styles.materialIndex} aria-hidden="true">
                      {material.index}
                    </span>
                  </div>
                  <div className={styles.materialBody}>
                    <p className={styles.materialTagline}>{material.tagline}</p>
                    <h3 id={`material-${material.id}`} className={styles.materialTitle}>
                      {material.name}
                    </h3>
                    <p className={styles.materialText}>{material.description}</p>
                    <dl className={styles.materialFacts}>
                      <div>
                        <dt>Best suited to</dt>
                        <dd>{material.bestFor}</dd>
                      </div>
                      <div>
                        <dt>In character</dt>
                        <dd>{material.character}</dd>
                      </div>
                    </dl>
                    <ArrowLink to="/roof-intelligence" className={styles.materialLink}>
                      Explore {material.name.toLowerCase()} in 3D
                    </ArrowLink>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <p className={styles.materialNote}>
            <span className={styles.noteDot} aria-hidden="true" />
            Flat roofing is specified only for flat and low-slope commercial roofs — never for a
            conventional pitched house. Use Roof Intelligence to compare materials and see an
            illustrative cost range.
          </p>
        </div>
      </section>

      <section className={styles.process} id="process" aria-labelledby="process-title">
        <div className="container">
          <Reveal>
            <SectionIntro
              eyebrow="04 — How we work"
              titleId="process-title"
              title={
                <>
                  A clear path from first call
                  <br />
                  to final inspection<span className="accent">.</span>
                </>
              }
              lede="Every project follows the same considered sequence. The scale changes, the standard does not."
            />
          </Reveal>
          <Reveal delay={80}>
            <ProcessTimeline steps={roofingProcess} label="Skyline roofing process" />
          </Reveal>
        </div>
      </section>

      <PageCta
        eyebrow="05 — Next step"
        titleId="services-cta-title"
        title={
          <>
            Let’s put your roof
            <br />
            on the plan<span className="accent">.</span>
          </>
        }
        lede="Tell us about the property and what you need from the roof. We’ll help you decide whether a repair, replacement or new installation is the right place to start."
        primary={{ to: '/contact', label: 'Get a Quote' }}
        secondary={{ to: '/roof-intelligence', label: 'Try Roof Intelligence' }}
        note="Illustrative planning only — every real project begins with a property assessment. Fictional demo brand."
      />
    </>
  );
}
