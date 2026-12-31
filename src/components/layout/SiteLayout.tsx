import type { MouseEvent } from 'react';
import { Suspense, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import { ScrollToTop } from './ScrollToTop';
import styles from './SiteLayout.module.css';

export function SiteLayout() {
  const mainRef = useRef<HTMLElement | null>(null);

  const handleSkip = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  return (
    <>
      <a href="#main-content" className="skip-link" onClick={handleSkip}>
        Skip to content
      </a>
      <ScrollToTop />
      <Header />
      <main id="main-content" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Suspense
          fallback={
            <div className="route-fallback" role="status" aria-live="polite">
              Loading…
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
