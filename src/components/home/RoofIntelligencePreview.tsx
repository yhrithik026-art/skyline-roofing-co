import { intelligenceSteps } from '../../data/home';
import { ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';
import styles from './RoofIntelligencePreview.module.css';

const materials = [
  { name: 'Asphalt', color: '#55595f', active: false },
  { name: 'Metal', color: '#2f363d', active: true },
  { name: 'Tile', color: '#b45f41', active: false },
  { name: 'Flat', color: '#7b7770', active: false },
  { name: 'Slate', color: '#3f4957', active: false },
];

const breakdown = [
  { label: 'Materials', pct: 44 },
  { label: 'Installation', pct: 38 },
  { label: 'Preparation', pct: 18 },
];

export function RoofIntelligencePreview() {
  return (
    <section className={styles.section} id="roof-intelligence" aria-labelledby="intelligence-title">
      <div className="container">
        <Reveal>
          <SectionIntro
            inverse
            eyebrow="03 — Roof Intelligence"
            titleId="intelligence-title"
            title={
              <>
                Know your roof.
                <br />
                Know your options<span className="accent">.</span>
              </>
            }
            lede="Roof Intelligence is a guided planning experience that turns what you know about your property into a clearer picture of scope, material and likely cost."
            action={
              <span className={styles.status}>
                <span className={styles.statusDot} aria-hidden="true" />
                Live tool
              </span>
            }
          />
        </Reveal>

        <div className={styles.layout}>
          <Reveal className={styles.content} delay={70}>
            <ol className={styles.steps}>
              {intelligenceSteps.map((step) => (
                <li key={step.index} className={styles.step}>
                  <span className={styles.stepIndex} aria-hidden="true">
                    {step.index}
                  </span>
                  <div>
                    <h3 className={styles.stepTitle}>{step.title}</h3>
                    <p className={styles.stepText}>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className={styles.ctaBlock}>
              <ButtonLink to="/roof-intelligence" variant="primary" size="lg">
                Open Roof Intelligence
              </ButtonLink>
              <p className={styles.note}>
                <Icon name="check" size={15} />
                <span>Deterministic by design — no AI, no automated photo diagnosis.</span>
              </p>
            </div>
          </Reveal>

          <Reveal className={styles.visualWrap} delay={140}>
            <figure className={styles.figure}>
              <div
                className={styles.panel}
                role="img"
                aria-label="Illustrative interface artwork for Roof Intelligence: a stylised gable roof model with standing-seam metal selected, material swatches, region choices, and static concept figures of 21,400 to 29,800 US dollars. The working six-step tool, 3D studio and estimator are available via the Open Roof Intelligence link."
              >
                <div className={styles.panelHeader} aria-hidden="true">
                  <div className={styles.panelBrand}>
                    <span className={styles.panelLogo}>
                      <Icon name="roof" size={15} />
                    </span>
                    <span>Roof Intelligence</span>
                  </div>
                  <span className={styles.previewPill}>
                    <span className={styles.previewDot} />
                    Illustration
                  </span>
                </div>

                <div className={styles.stage} aria-hidden="true">
                  <div className={styles.stageTop}>
                    <div className={styles.segment}>
                      <span className={styles.segmentActive}>Residential</span>
                      <span>Commercial</span>
                    </div>
                    <span className={styles.stageTag}>Gable · 32° pitch</span>
                  </div>

                  <svg
                    className={styles.roofSvg}
                    viewBox="0 0 640 320"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    focusable="false"
                  >
                    <ellipse cx="384" cy="292" rx="232" ry="17" fill="#000000" opacity="0.35" />

                    {/* Right side wall */}
                    <polygon
                      points="450,290 450,214 580,156 580,232"
                      fill="#202020"
                      stroke="#4b4b4b"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                    <path d="M450 242 580 184M450 266 580 208" stroke="#363636" strokeWidth="1" />

                    {/* Front gable wall */}
                    <polygon
                      points="174,290 450,290 450,214 312,143 174,214"
                      fill="#292929"
                      stroke="#5a5a5a"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />

                    {/* Glazing */}
                    <rect x="216" y="222" width="196" height="60" fill="#151515" stroke="#606060" />
                    <path
                      d="M281 222v60M348 222v60M216 236h196"
                      stroke="#545454"
                      strokeWidth="1"
                    />
                    <rect x="424" y="232" width="12" height="44" fill="#171717" stroke="#4a4a4a" />

                    {/* Standing-seam roof plane */}
                    <polygon
                      points="310,122 476,210 606,152 440,64"
                      fill="#3a3a3a"
                      stroke="#9a9a9a"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M325.6 115.04 491.6 203.04M343.8 106.92 509.8 194.92M362 98.8 528 186.8M380.2 90.68 546.2 178.68M398.4 82.56 564.4 170.56M416.6 74.44 582.6 162.44"
                      stroke="#ffffff"
                      strokeOpacity="0.16"
                      strokeWidth="1.1"
                    />

                    {/* Rake and eave edges */}
                    <path d="M310 122 146 206" stroke="#9b9b9b" strokeWidth="2" strokeLinecap="round" />
                    <path
                      d="M310 122 476 210 606 152 440 64"
                      stroke="#b0b0b0"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />

                    {/* Ridge accent */}
                    <path
                      d="M310 122 440 64"
                      stroke="#ff7200"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="310" cy="122" r="3.6" fill="#ff7200" />
                    <circle cx="440" cy="64" r="3.6" fill="#ff7200" />

                    {/* Architectural dimension marks */}
                    <g stroke="#ff7200" strokeOpacity="0.5" strokeWidth="1.1">
                      <path d="M120 148v142M114 148h12M114 290h12" />
                      <path d="M174 308h276M174 302v12M450 302v12" />
                    </g>
                  </svg>
                </div>

                <div className={styles.controls} aria-hidden="true">
                  <div className={styles.controlGroup}>
                    <span className={styles.controlLabel}>Material</span>
                    <div className={styles.materials}>
                      {materials.map((material) => (
                        <span
                          key={material.name}
                          className={`${styles.material} ${material.active ? styles.materialActive : ''}`}
                        >
                          <span
                            className={styles.swatch}
                            style={{ backgroundColor: material.color }}
                          />
                          {material.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className={styles.controlGroup}>
                    <span className={styles.controlLabel}>Region</span>
                    <div className={styles.currency}>
                      <span className={styles.currencyActive}>USD</span>
                      <span>CAD</span>
                      <span>AUD</span>
                    </div>
                  </div>
                </div>

                <div className={styles.estimate} aria-hidden="true">
                  <div className={styles.estimateMain}>
                    <p className={styles.estimateLabel}>Illustrative estimate range</p>
                    <p className={styles.estimateValue}>
                      $21,400 <span className={styles.estimateDash}>–</span> $29,800
                    </p>
                  </div>
                  <div className={styles.breakdown}>
                    {breakdown.map((item) => (
                      <div key={item.label} className={styles.breakdownItem}>
                        <div className={styles.breakdownRow}>
                          <span>{item.label}</span>
                          <span>{item.pct}%</span>
                        </div>
                        <div className={styles.bar}>
                          <span style={{ width: `${item.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <figcaption className={styles.caption}>
                Static interface illustration — the figures shown are concept values, not a live
                estimate. Open the tool for the working assessment, 3D studio and calculator.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
