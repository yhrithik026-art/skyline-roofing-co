import { PageCta } from '../components/pages/PageCta';
import { RoofIntelligenceApp } from '../components/ri/RoofIntelligenceApp';
import { Icon, type IconName } from '../components/ui/Icon';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './RoofIntelligencePage.module.css';

interface Principle {
  icon: IconName;
  title: string;
  text: string;
}

const principles: Principle[] = [
  {
    icon: 'estimate',
    title: 'Fixed rules, visible working',
    text: 'Area geometry, material rates, regional indices and every multiplier are shown on the estimate step. Change an answer and the numbers recalculate deterministically.',
  },
  {
    icon: 'upload',
    title: 'Photos never leave the tab',
    text: 'Optional roof photos are previewed locally with object URLs. There is no upload, no storage server and no automated damage detection or diagnosis.',
  },
  {
    icon: 'cube',
    title: '3D only when you ask for it',
    text: 'The Three.js studio is a separate lazy-loaded chunk that downloads at the material step. If WebGL is unavailable, a labelled 2D preview keeps the assessment working.',
  },
  {
    icon: 'info',
    title: 'Planning range, not a quote',
    text: 'Outputs are illustrative figures from fictional demo rates for the USA, Canada and Australia. A real project always needs an on-site assessment and written quote.',
  },
];

export default function RoofIntelligencePage() {
  usePageMeta({
    title: 'Roof Intelligence — 6-Step Roof Assessment, 3D Studio & Estimate | Skyline Roofing Co.',
    description:
      'Use Skyline Roof Intelligence: a guided six-step roof assessment with footprint-to-area geometry, condition notes, a lazy-loaded 3D material studio and a transparent deterministic cost estimate for the USA, Canada and Australia. No AI, no uploads.',
    path: '/roof-intelligence',
  });

  return (
    <>
      <section className={styles.hero} aria-labelledby="ri-page-title">
        <div className="container">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.eyebrowIndex}>RI</span>
                Roof Intelligence · Interactive planning tool
              </p>
              <h1 id="ri-page-title" className={styles.heroTitle}>
                Measure it, model it,
                <br />
                then price the scope<span className="accent">.</span>
              </h1>
              <p className={styles.heroLede}>
                A guided six-step assessment that turns property details, roof condition and
                material choices into a transparent, illustrative cost range — with an interactive
                3D studio in the middle. Built entirely from fixed rules in your browser.
              </p>
              <ul className={styles.heroChips} aria-label="Tool facts">
                <li>
                  <Icon name="check" size={15} strokeWidth={2.4} />
                  No AI or chatbot
                </li>
                <li>
                  <Icon name="check" size={15} strokeWidth={2.4} />
                  Photos stay on your device
                </li>
                <li>
                  <Icon name="check" size={15} strokeWidth={2.4} />
                  USA · Canada · Australia
                </li>
                <li>
                  <Icon name="check" size={15} strokeWidth={2.4} />
                  3D loads on demand
                </li>
              </ul>
            </div>

            <aside className={styles.heroCard} aria-label="How the tool is structured">
              <p className={styles.heroCardLabel}>The six steps</p>
              <ol className={styles.heroSteps}>
                {[
                  'Property type & country',
                  'Measurements & roof form',
                  'Condition & local photos',
                  '3D material studio',
                  'Project scope & options',
                  'Transparent estimate',
                ].map((label, index) => (
                  <li key={label}>
                    <span className={styles.heroStepIndex} aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ol>
              <p className={styles.heroCardNote}>
                <Icon name="info" size={15} />
                <span>About 2–3 minutes. You can move back and edit any answer.</span>
              </p>
            </aside>
          </div>
        </div>
      </section>

      <RoofIntelligenceApp />

      <section className={styles.principles} aria-labelledby="ri-principles-title">
        <div className="container">
          <div className={styles.principlesHead}>
            <p className={styles.principlesEyebrow}>Under the hood</p>
            <h2 id="ri-principles-title" className={styles.principlesTitle}>
              A planning tool you can actually audit<span className="accent">.</span>
            </h2>
            <p className={styles.principlesLede}>
              Roof Intelligence is deliberately simple and rule-based. There is no model making
              decisions about your roof — every result is arithmetic you can inspect.
            </p>
          </div>

          <div className={styles.principleGrid}>
            {principles.map((principle) => (
              <article key={principle.title} className={styles.principleCard}>
                <span className={styles.principleIcon} aria-hidden="true">
                  <Icon name={principle.icon} size={21} />
                </span>
                <h3 className={styles.principleTitle}>{principle.title}</h3>
                <p className={styles.principleText}>{principle.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PageCta
        eyebrow="06 — Next step"
        titleId="ri-cta-title"
        title={
          <>
            Have an estimate to discuss?
            <br />
            Send the summary with your enquiry<span className="accent">.</span>
          </>
        }
        lede="Save or copy your Roof Intelligence summary, then attach it to the demo contact form. It gives a real conversation a clear starting point — without pretending the tool is a quote."
        primary={{ to: '/contact', label: 'Go to the contact form' }}
        secondary={{ to: '/services', label: 'Review services' }}
        note="The contact form is a front-end demo until a real endpoint is connected. Nothing is transmitted."
      />
    </>
  );
}
