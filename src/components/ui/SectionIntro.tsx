import type { ReactNode } from 'react';
import styles from './SectionIntro.module.css';

interface SectionIntroProps {
  eyebrow: string;
  title: ReactNode;
  titleId?: string;
  lede?: ReactNode;
  action?: ReactNode;
  inverse?: boolean;
  compact?: boolean;
  stacked?: boolean;
  className?: string;
}

export function SectionIntro({
  eyebrow,
  title,
  titleId,
  lede,
  action,
  inverse = false,
  compact = false,
  stacked = false,
  className,
}: SectionIntroProps) {
  const classes = [
    styles.intro,
    inverse ? styles.inverse : '',
    compact ? styles.compact : '',
    stacked ? styles.stacked : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={classes}>
      <div className={styles.top}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        {action ? <div className={styles.action}>{action}</div> : null}
      </div>
      <div className={styles.main}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {lede ? <div className={styles.lede}>{lede}</div> : null}
      </div>
    </header>
  );
}
