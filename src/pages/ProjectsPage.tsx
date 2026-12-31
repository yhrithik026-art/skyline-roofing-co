import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { PageCta } from '../components/pages/PageCta';
import { PageHero } from '../components/pages/PageHero';
import { ButtonLink } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { ResponsiveImage } from '../components/ui/ResponsiveImage';
import { Reveal } from '../components/ui/Reveal';
import { SectionIntro } from '../components/ui/SectionIntro';
import {
  projectConceptsFull,
  projectFilters,
  type ProjectMaterialFilter,
  type ProjectPropertyFilter,
} from '../data/projects';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './ProjectsPage.module.css';

export default function ProjectsPage() {
  usePageMeta({
    title: 'Projects — Roofing Concept Studies | Skyline Roofing Co.',
    description:
      'Explore an editorial portfolio of representative residential and commercial roofing concept studies — filter by property type and roofing material. Illustrative concepts only.',
    path: '/projects',
  });

  const [propertyFilter, setPropertyFilter] = useState<ProjectPropertyFilter>('all');
  const [materialFilter, setMaterialFilter] = useState<ProjectMaterialFilter>('all');
  const [activeId, setActiveId] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const filtered = useMemo(
    () =>
      projectConceptsFull.filter(
        (project) =>
          (propertyFilter === 'all' || project.propertyType === propertyFilter) &&
          (materialFilter === 'all' || project.materialId === materialFilter),
      ),
    [propertyFilter, materialFilter],
  );

  const active = activeId
    ? (projectConceptsFull.find((project) => project.id === activeId) ?? null)
    : null;

  useLockBodyScroll(Boolean(active));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active && !dialog.open) {
      dialog.showModal();
    } else if (!active && dialog.open) {
      dialog.close();
    }
  }, [active]);

  const openProject = (id: string, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setActiveId(id);
  };

  const handleDialogClose = () => {
    setActiveId(null);
    triggerRef.current?.focus();
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  };

  const resetFilters = () => {
    setPropertyFilter('all');
    setMaterialFilter('all');
  };

  const hasFilters = propertyFilter !== 'all' || materialFilter !== 'all';
  const residentialCount = projectConceptsFull.filter(
    (project) => project.propertyType === 'residential',
  ).length;
  const commercialCount = projectConceptsFull.filter(
    (project) => project.propertyType === 'commercial',
  ).length;
  const materialCount = new Set(projectConceptsFull.map((project) => project.materialId)).size;

  return (
    <>
      <PageHero
        eyebrow="Projects — Concept studies"
        title={
          <>
            Roof studies in form,
            <br />
            material and light<span className="accent">.</span>
          </>
        }
        lede="An editorial index of representative concept studies exploring how roof shape, material and detailing can sharpen a home or a commercial building. Every study here is an illustrative concept — not a built commission."
        image={{
          base: 'project-slate',
          widths: [800, 1600],
          width: 1600,
          height: 1200,
          sizes: '(max-width: 900px) 94vw, 46vw',
          alt: 'White house with a steep natural slate roof and red-framed dormer windows',
        }}
        caption="Illustrative concept study 04 — Slate Ridge House, natural slate."
        actions={
          <>
            <ButtonLink to="/roof-intelligence" variant="primary" size="lg">
              Explore Roof Intelligence
            </ButtonLink>
            <ButtonLink to="/contact" variant="outlineDark" size="lg">
              Get a Quote
            </ButtonLink>
          </>
        }
        highlights={[
          { label: 'Collection', value: `${projectConceptsFull.length} illustrative concept studies` },
          { label: 'Property types', value: `${residentialCount} residential · ${commercialCount} commercial` },
          { label: 'Roof materials', value: `${materialCount} material families explored` },
        ]}
      />

      <section className={styles.portfolio} aria-labelledby="portfolio-title">
        <div className="container">
          <Reveal>
            <SectionIntro
              eyebrow="01 — Concept index"
              titleId="portfolio-title"
              title={
                <>
                  Selected roof
                  <br />
                  studies<span className="accent">.</span>
                </>
              }
              lede="Filter the collection by property type or roof material. Open any study to read the design notes and see the roof form and material approach."
            />
          </Reveal>

          <Reveal delay={60}>
            <div className={styles.filterBar}>
              <div className={styles.filterGroups}>
                <div
                  className={styles.filterGroup}
                  role="group"
                  aria-labelledby="filter-property-label"
                >
                  <span id="filter-property-label" className={styles.filterLabel}>
                    Property
                  </span>
                  <div className={styles.filterOptions}>
                    {projectFilters.property.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className={`${styles.filterButton} ${
                          propertyFilter === option.id ? styles.filterActive : ''
                        }`}
                        aria-pressed={propertyFilter === option.id}
                        onClick={() => setPropertyFilter(option.id)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={styles.filterGroup}
                  role="group"
                  aria-labelledby="filter-material-label"
                >
                  <span id="filter-material-label" className={styles.filterLabel}>
                    Roof material
                  </span>
                  <div className={styles.filterOptions}>
                    {projectFilters.material.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className={`${styles.filterButton} ${
                          materialFilter === option.id ? styles.filterActive : ''
                        }`}
                        aria-pressed={materialFilter === option.id}
                        onClick={() => setMaterialFilter(option.id)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.filterFoot}>
                <p className={styles.resultCount} role="status" aria-live="polite">
                  {filtered.length === projectConceptsFull.length
                    ? `Showing all ${projectConceptsFull.length} concept studies`
                    : `Showing ${filtered.length} of ${projectConceptsFull.length} concept studies`}
                </p>
                {hasFilters ? (
                  <button type="button" className={styles.resetButton} onClick={resetFilters}>
                    Reset filters
                  </button>
                ) : null}
              </div>
            </div>
          </Reveal>

          {filtered.length > 0 ? (
            <div className={styles.grid}>
              {filtered.map((project, index) => (
                <Reveal key={project.id} className={styles.cardWrap} delay={(index % 2) * 70}>
                  <article className={styles.card} aria-labelledby={`project-${project.id}`}>
                    <div className={`${styles.media} ${styles[project.format]}`}>
                      <ResponsiveImage
                        base={project.imageBase}
                        widths={project.imageWidths}
                        width={project.width}
                        height={project.height}
                        sizes={project.sizes}
                        alt={project.alt}
                        className={styles.image}
                      />
                      <span className={styles.badge}>Illustrative concept</span>
                    </div>
                    <div className={styles.info}>
                      <p className={styles.meta}>
                        <span className={styles.metaIndex}>{project.index}</span>
                        <span className={styles.metaRule} aria-hidden="true" />
                        <span>
                          {project.propertyLabel} · {project.materialLabel}
                        </span>
                      </p>
                      <h3 id={`project-${project.id}`} className={styles.title}>
                        {project.title}
                      </h3>
                      <p className={styles.summary}>{project.summary}</p>
                      <button
                        type="button"
                        className={styles.viewButton}
                        aria-haspopup="dialog"
                        onClick={(event) => openProject(project.id, event.currentTarget)}
                      >
                        <span>View concept</span>
                        <Icon name="arrowUpRight" size={16} />
                      </button>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className={styles.empty} role="status">
              <span className={styles.emptyMark} aria-hidden="true">
                <Icon name="layers" size={22} />
              </span>
              <h3 className={styles.emptyTitle}>No concept studies match those filters.</h3>
              <p className={styles.emptyText}>
                Try another combination of property type and roof material — for example,
                Residential with Metal, or Commercial with Flat.
              </p>
              <button type="button" className={styles.emptyButton} onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          )}

          <p className={styles.disclaimer}>
            <span className={styles.disclaimerDot} aria-hidden="true" />
            Every project on this page is a representative concept study created for this fictional
            demo brand. Titles, descriptions and photography illustrate roofing ideas — they are
            not built commissions, client work, real locations or dated case studies.
          </p>
        </div>
      </section>

      <PageCta
        eyebrow="02 — Start a study"
        titleId="projects-cta-title"
        title={
          <>
            Have a roof in mind?
            <br />
            Let’s study it properly<span className="accent">.</span>
          </>
        }
        lede="Tell us about the property and what you want the roof to achieve. Or build an illustrative estimate first with Roof Intelligence."
        primary={{ to: '/contact', label: 'Get a Quote' }}
        secondary={{ to: '/roof-intelligence', label: 'Try Roof Intelligence' }}
        note="Representative concept studies only. A real project starts with a property assessment."
      />

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="project-dialog-title"
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
      >
        {active ? (
          <div className={styles.dialogShell}>
            <div className={styles.dialogBar}>
              <span className={styles.dialogBarLabel}>
                Concept study {active.index} — {active.propertyLabel}
              </span>
              <button
                type="button"
                className={styles.dialogClose}
                aria-label="Close project concept"
                onClick={() => dialogRef.current?.close()}
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className={styles.dialogScroll}>
              <div className={styles.dialogGrid}>
                <div className={styles.dialogMedia}>
                  <ResponsiveImage
                    base={active.imageBase}
                    widths={active.imageWidths}
                    width={active.width}
                    height={active.height}
                    sizes="(max-width: 900px) 94vw, 480px"
                    alt={active.alt}
                    className={styles.dialogImage}
                  />
                  <span className={styles.dialogMediaBadge}>Illustrative concept</span>
                </div>

                <div className={styles.dialogContent}>
                  <h2 id="project-dialog-title" className={styles.dialogTitle}>
                    {active.title}
                  </h2>
                  <ul className={styles.dialogTags} aria-label="Concept classifications">
                    <li>{active.propertyLabel}</li>
                    <li>{active.materialLabel}</li>
                  </ul>
                  <p className={styles.dialogText}>{active.concept}</p>

                  <dl className={styles.dialogFacts}>
                    <div>
                      <dt>Roof form</dt>
                      <dd>{active.roofForm}</dd>
                    </div>
                    <div>
                      <dt>Material approach</dt>
                      <dd>{active.materialLabel}</dd>
                    </div>
                  </dl>

                  <h3 className={styles.dialogSubtitle}>Design notes</h3>
                  <ul className={styles.dialogNotes}>
                    {active.approach.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>

                  <p className={styles.dialogDisclaimer}>
                    <Icon name="info" size={15} />
                    <span>
                      Representative concept study for this fictional demo brand — not a built
                      project, client commission, real location or dated case study.
                    </span>
                  </p>

                  <div className={styles.dialogActions}>
                    <ButtonLink
                      to="/contact"
                      variant="dark"
                      size="md"
                      onClick={() => dialogRef.current?.close()}
                    >
                      Discuss a similar roof
                    </ButtonLink>
                    <ButtonLink
                      to="/roof-intelligence"
                      variant="outlineDark"
                      size="md"
                      onClick={() => dialogRef.current?.close()}
                    >
                      Try Roof Intelligence
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
