import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { primaryNav } from '../../data/site';
import { useLockBodyScroll } from '../../lib/useLockBodyScroll';
import { useScrolled } from '../../lib/useScrolled';
import { ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import styles from './Header.module.css';

export function Header() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(8);
  const { pathname } = useLocation();
  const headerRef = useRef<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useLockBodyScroll(open);

  const closeMenu = useCallback(() => setOpen(false), []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close if the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1081px)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  // Focus management, Escape to close and a simple focus trap while open.
  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const firstLink = panel?.querySelector<HTMLElement>('a[href], button:not([disabled])');
    firstLink?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;
      const header = headerRef.current;
      if (!header) return;

      const focusable = Array.from(
        header.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ).filter((element) => element.offsetParent !== null);

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !header.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const classes = [styles.header, scrolled ? styles.scrolled : '', open ? styles.open : '']
    .filter(Boolean)
    .join(' ');

  return (
    <header ref={headerRef} className={classes}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand} aria-label="Skyline Roofing Co. — Home">
          <img
            src="/brand/skyline-roofing-lockup.svg"
            alt="Skyline Roofing Co."
            width={800}
            height={300}
          />
        </Link>

        <nav className={styles.nav} aria-label="Primary">
          {primaryNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                [styles.navLink, isActive ? styles.active : ''].filter(Boolean).join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <ButtonLink to="/contact" variant="primary" size="sm" className={styles.headerCta}>
            Get a Quote
          </ButtonLink>
          <button
            ref={toggleRef}
            type="button"
            className={styles.menuToggle}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <span className={styles.menuText}>{open ? 'Close' : 'Menu'}</span>
            <span className={styles.menuIcon}>
              <Icon name={open ? 'close' : 'menu'} size={20} />
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-navigation" ref={panelRef} className={styles.mobilePanel}>
          <div className={`container ${styles.mobileInner}`}>
            <nav className={styles.mobileNav} aria-label="Mobile">
              {primaryNav.map((item, index) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    [styles.mobileLink, isActive ? styles.mobileActive : '']
                      .filter(Boolean)
                      .join(' ')
                  }
                >
                  <span className={styles.mobileIndex}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={styles.mobileLabel}>{item.label}</span>
                  <Icon name="arrowUpRight" size={20} />
                </NavLink>
              ))}
            </nav>

            <div className={styles.mobileFooter}>
              <ButtonLink
                to="/contact"
                variant="primary"
                size="lg"
                className={styles.mobileCta}
                onClick={closeMenu}
              >
                Get a Quote
              </ButtonLink>
              <p className={styles.mobileNote}>
                Residential &amp; Commercial Roofing
                <br />
                USA · Canada · Australia
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
