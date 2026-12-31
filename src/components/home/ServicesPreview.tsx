import { servicePreviews } from '../../data/home';
import { ArrowLink } from '../ui/ArrowLink';
import { ResponsiveImage } from '../ui/ResponsiveImage';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';
import styles from './ServicesPreview.module.css';

export function ServicesPreview() {
  return (
    <section className={styles.section} id="services" aria-labelledby="services-title">
      <div className="container">
        <Reveal>
          <SectionIntro
            eyebrow="01 — Services"
            titleId="services-title"
            title={
              <>
                Two disciplines.
                <br />
                One standard<span className="accent">.</span>
              </>
            }
            lede="Whether it shelters a family home or a busy commercial property, every Skyline roof starts the same way: understand the building first, then detail the roof to suit it."
            action={<ArrowLink to="/services">All services</ArrowLink>}
          />
        </Reveal>

        <div className={styles.grid}>
          {servicePreviews.map((service, index) => (
            <Reveal key={service.id} className={styles.card} delay={index * 110}>
              <article aria-labelledby={`service-${service.id}`}>
                <div className={styles.media}>
                  <ResponsiveImage
                    base={service.imageBase}
                    widths={service.imageWidths}
                    width={service.imageWidth}
                    height={service.imageHeight}
                    sizes={service.sizes}
                    alt={service.alt}
                    className={styles.image}
                  />
                  <span className={styles.badge}>
                    <span className={styles.badgeIndex}>{service.index}</span>
                    {service.title.split(' ')[0]}
                  </span>
                </div>

                <div className={styles.body}>
                  <h3 id={`service-${service.id}`} className={styles.title}>
                    {service.title}
                  </h3>
                  <p className={styles.description}>{service.description}</p>
                  <ul className={styles.tags} aria-label={`${service.title} capabilities`}>
                    {service.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <ArrowLink to={service.to} className={styles.link}>
                    {service.linkLabel}
                  </ArrowLink>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
