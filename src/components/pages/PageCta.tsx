import type { ReactNode } from 'react';
import { ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Reveal } from '../ui/Reveal';
import styles from './PageCta.module.css';

interface PageCtaProps {
  eyebrow: string;
  title: ReactNode;
  titleId: string;
  lede: string;
  primary: { to: string; label: string };
  secondary?: { to: string; label: string };
  note?: string;
}

export function PageCta({ eyebrow, title, titleId, lede, primary, secondary, note }: PageCtaProps) {
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className="container">
        <Reveal>
          <div className={styles.panel}>
            <svg
              className={styles.drawing}
              viewBox="0 0 520 420"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <g
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M30 330 260 92l230 238" opacity="0.55" />
                <path d="M72 330 260 128l188 202" />
                <path d="M16 330h488" />
                <path d="M260 128v202M120 330v-52M400 330v-52" />
                <path d="M260 128 170 330M260 128l90 202" opacity="0.7" />
                <path d="M0 372h520" opacity="0.5" />
                <path d="M0 392h520" opacity="0.25" />
                <rect x="232" y="170" width="56" height="56" rx="2" opacity="0.8" />
                <path d="M260 170v56M232 198h56" opacity="0.8" />
              </g>
            </svg>

            <div className={styles.content}>
              <p className={styles.eyebrow}>{eyebrow}</p>
              <h2 id={titleId} className={styles.title}>
                {title}
              </h2>
              <p className={styles.lede}>{lede}</p>
              <div className={styles.actions}>
                <ButtonLink to={primary.to} variant="primary" size="lg">
                  {primary.label}
                </ButtonLink>
                {secondary ? (
                  <ButtonLink to={secondary.to} variant="ghostLight" size="lg">
                    {secondary.label}
                  </ButtonLink>
                ) : null}
              </div>
              {note ? (
                <p className={styles.note}>
                  <Icon name="info" size={15} />
                  <span>{note}</span>
                </p>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
