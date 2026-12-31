import { ButtonLink } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import styles from './ContactCta.module.css';

export function ContactCta() {
  return (
    <section className={styles.section} id="contact" aria-labelledby="contact-title">
      <div className="container">
        <Reveal>
          <div className={styles.panel}>
            <svg
              className={styles.drawing}
              viewBox="0 0 560 460"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <g
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Dimension offset lines */}
                <path d="M34 296 280 72l246 224" opacity="0.5" />
                <path d="M22 288l12 8-4 14M538 288l-12 8 4 14" opacity="0.5" />

                {/* Roof build-up */}
                <path d="M56 352 280 122l224 230" />
                <path d="M98 352 280 160l182 192" />
                <path d="M30 352h500" />

                {/* Truss and structure */}
                <path d="M280 160v260M126 418h308M126 352v66M434 352v66" />
                <path d="M186 260h188M280 160 186 418M280 160l94 258" />

                {/* Gable window */}
                <circle cx="280" cy="236" r="27" />
                <path d="M253 236h54M280 209v54" />

                {/* Ground line */}
                <path d="M0 438h560" opacity="0.55" />
                <path d="M0 452h560" opacity="0.3" />
              </g>
            </svg>

            <div className={styles.content}>
              <p className={styles.eyebrow}>05 — Start a conversation</p>
              <h2 id="contact-title" className={styles.title}>
                Let’s talk about
                <br />
                your roof<span className={styles.dot}>.</span>
              </h2>
              <p className={styles.lede}>
                Planning a replacement, a repair, or simply weighing up your options? Tell us
                what you’re working with and we’ll help you take the next step.
              </p>
              <div className={styles.actions}>
                <ButtonLink to="/contact" variant="dark" size="lg">
                  Get a Quote
                </ButtonLink>
                <p className={styles.meta}>
                  Residential &amp; Commercial
                  <br />
                  USA · Canada · Australia
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
