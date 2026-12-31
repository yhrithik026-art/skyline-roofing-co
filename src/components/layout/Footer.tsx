import { Link } from 'react-router-dom';
import { footerServices, primaryNav } from '../../data/site';
import { Icon } from '../ui/Icon';
import styles from './Footer.module.css';

export function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div className={styles.brandCol}>
          <Link to="/" className={styles.brandPlate} aria-label="Skyline Roofing Co. — Home">
            <img
              src="/brand/skyline-roofing-lockup.svg"
              alt="Skyline Roofing Co."
              width={800}
              height={300}
              loading="lazy"
            />
          </Link>
          <p className={styles.brandLine}>
            Design-led residential and commercial roofing for properties across the USA, Canada
            and Australia.
          </p>
          <Link to="/contact" className={styles.footerCta}>
            <span>Start a project</span>
            <Icon name="arrowUpRight" size={16} />
          </Link>
        </div>

        <nav className={styles.col} aria-labelledby="footer-navigate">
          <h2 id="footer-navigate" className={styles.colTitle}>
            Navigate
          </h2>
          <ul>
            {primaryNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={styles.col} aria-labelledby="footer-services">
          <h2 id="footer-services" className={styles.colTitle}>
            Services
          </h2>
          <ul>
            {footerServices.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={`${styles.col} ${styles.riCol}`}>
          <h2 className={styles.colTitle}>Roof Intelligence</h2>
          <p className={styles.riText}>
            Assess your roof, explore materials in an interactive 3D studio and build a
            transparent, illustrative cost estimate — no AI, no uploads.
          </p>
          <Link to="/roof-intelligence" className={styles.footerCta}>
            <span>Open Roof Intelligence</span>
            <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <p>© {year} Skyline Roofing Co. All rights reserved.</p>
        <p className={styles.legal}>
          Fictional demo brand. Representative imagery via Unsplash &amp; Pexels.
        </p>
        <button type="button" className={styles.topButton} onClick={scrollToTop}>
          <span>Back to top</span>
          <Icon name="arrowUp" size={15} />
        </button>
      </div>
    </footer>
  );
}
