import { Link } from 'react-router-dom';
import { projectConcepts } from '../../data/home';
import { ArrowLink } from '../ui/ArrowLink';
import { Icon } from '../ui/Icon';
import { ResponsiveImage } from '../ui/ResponsiveImage';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';
import styles from './FeaturedProjects.module.css';

export function FeaturedProjects() {
  return (
    <section className={styles.section} id="projects" aria-labelledby="projects-title">
      <div className="container">
        <Reveal>
          <SectionIntro
            eyebrow="02 — Featured Projects"
            titleId="projects-title"
            title={
              <>
                Roofs that hold
                <br />
                the whole picture<span className="accent">.</span>
              </>
            }
            lede="Three representative concept studies exploring how roof form, material and detailing can sharpen a home or a commercial building."
            action={<ArrowLink to="/projects">View all projects</ArrowLink>}
          />
        </Reveal>

        <div className={styles.grid}>
          {projectConcepts.map((project, index) => (
            <Reveal
              key={project.id}
              className={`${styles.project} ${styles[project.id] ?? ''}`}
              delay={index === 1 ? 120 : index * 60}
            >
              <article>
                <div className={styles.media}>
                  <ResponsiveImage
                    base={project.imageBase}
                    widths={project.imageWidths}
                    width={project.imageWidth}
                    height={project.imageHeight}
                    sizes={project.sizes}
                    alt={project.alt}
                    className={styles.image}
                  />
                </div>
                <div className={styles.info}>
                  <p className={styles.meta}>
                    <span className={styles.metaIndex}>{project.index}</span>
                    <span className={styles.metaRule} aria-hidden="true" />
                    <span className={styles.metaText}>{project.meta}</span>
                  </p>
                  <h3 className={styles.title}>
                    <Link to={project.to}>{project.title}</Link>
                  </h3>
                  <p className={styles.description}>{project.description}</p>
                </div>
              </article>
            </Reveal>
          ))}

          <Reveal className={styles.archive} delay={140}>
            <span className={styles.archiveMark} aria-hidden="true">
              <Icon name="arrowUpRight" size={20} />
            </span>
            <div className={styles.archiveCopy}>
              <p className={styles.archiveEyebrow}>Project index</p>
              <h3 className={styles.archiveTitle}>
                Eight concept studies,
                <br />
                one considered index.
              </h3>
            </div>
            <ArrowLink to="/projects" tone="inverse" className={styles.archiveLink}>
              Explore Projects
            </ArrowLink>
          </Reveal>
        </div>

        <p className={styles.disclaimer}>
          <span className={styles.disclaimerDot} aria-hidden="true" />
          Representative concept studies for this fictional demo brand — not real client
          commissions.
        </p>
      </div>
    </section>
  );
}
