import { ArrowLink } from '../components/ui/ArrowLink';
import { ButtonLink } from '../components/ui/Button';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  usePageMeta({
    title: 'Page not found — Skyline Roofing Co.',
    description: 'The page you requested could not be found. Return to the Skyline Roofing Co. homepage.',
    noindex: true,
  });

  return (
    <div className={styles.page}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>Error 404</p>
          <h1 className={styles.title}>
            This page is off the plan<span className="accent">.</span>
          </h1>
          <p className={styles.text}>
            The address you followed doesn’t exist on this site. Head back to the homepage to
            continue exploring Skyline Roofing Co.
          </p>
          <div className={styles.actions}>
            <ButtonLink to="/" variant="dark" size="lg" icon="arrowRight">
              Back to homepage
            </ButtonLink>
            <ArrowLink to="/contact">Get a Quote</ArrowLink>
          </div>
        </div>
      </div>
    </div>
  );
}
