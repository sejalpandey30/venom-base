import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { DATASET } from '@/lib/dataset';
import { useColorMode } from '@/color-mode';
import { AppLink } from '@/components/AppLink';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', index: '01', isEnd: true },
  { to: '/explorer', label: 'Explorer', index: '02' },
  { to: '/compare', label: 'Compare', index: '03' },
  { to: '/toxins', label: 'Toxins', index: '04' },
  { to: '/antivenoms', label: 'Antivenoms', index: '05' },
  { to: '/sources', label: 'Sources', index: '06' },
  { to: '/contribute', label: 'Add Species', index: '07' },
];

export function Layout() {
  const { pathname } = useLocation();
  const { mode, toggleMode } = useColorMode();
  const { stats } = DATASET;
  const isDark = mode === 'dark';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  const isActive = (to: string, isEnd?: boolean) =>
    isEnd ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <div className="atlas-shell">
      <a
        className="atlas-skip-link"
        href="#main"
        onClick={(event) => {
          // HashRouter owns the URL fragment, so move focus without touching it.
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>

      <header className="atlas-masthead">
        <div className="atlas-container">
          <div className="atlas-topbar">
            <AppLink to="/" className="atlas-brand">
              <span className="atlas-brand-mark" aria-hidden="true">
                VK
              </span>
              <span className="atlas-brand-text">
                <span className="atlas-brand-title">Venom Knowledge Base</span>
                <span className="atlas-brand-sub">
                  {stats.speciesCount} species · {stats.verifiedReferenceCount}/{stats.referenceCount}{' '}
                  verified refs
                </span>
              </span>
            </AppLink>

            <div className="atlas-topbar-actions">
              <span className="atlas-topbar-note">Research reference · not medical advice</span>
              <IconButton
                label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                tooltip={isDark ? 'Light mode' : 'Dark mode'}
                variant="ghost"
                size="sm"
                icon={<Icon icon={isDark ? Sun : Moon} size="sm" />}
                onClick={toggleMode}
              />
            </div>
          </div>

          <nav className="atlas-nav" aria-label="Main navigation">
            {NAV_ITEMS.map(({ to, label, index, isEnd }) => (
              <AppLink
                key={to}
                to={to}
                className="atlas-nav-link"
                aria-current={isActive(to, isEnd) ? 'page' : undefined}
              >
                <span className="atlas-nav-index" aria-hidden="true">
                  {index}
                </span>
                <span>{label}</span>
              </AppLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" className="atlas-main" tabIndex={-1}>
        <div className="atlas-container">
          <Outlet />
        </div>
      </main>

      <footer className="atlas-footer">
        <div className="atlas-container">
          <div className="atlas-footer-row">
            <div className="atlas-footer-note">
              <Icon icon="warning" color="warning" size="sm" />
              <span>
                <strong>Research &amp; educational reference only — not medical advice.</strong>{' '}
                Summaries are paraphrased from cited peer-reviewed sources and verified against
                PubMed, Europe PMC, and Crossref. Always consult primary literature and emergency
                medical care for any envenoming.
              </span>
            </div>
            <div className="atlas-footer-date">
              Data compiled: {DATASET.generatedAt.slice(0, 10)}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
