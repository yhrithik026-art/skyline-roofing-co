import type { ProcessStep } from '../../data/services';
import styles from './ProcessTimeline.module.css';

interface ProcessTimelineProps {
  steps: ProcessStep[];
  label?: string;
}

export function ProcessTimeline({ steps, label = 'Roofing process' }: ProcessTimelineProps) {
  return (
    <ol className={styles.timeline} aria-label={label}>
      {steps.map((step) => (
        <li key={step.index} className={styles.step}>
          <span className={styles.marker} aria-hidden="true" />
          <p className={styles.index}>Step {step.index}</p>
          <h3 className={styles.title}>{step.title}</h3>
          <p className={styles.text}>{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
