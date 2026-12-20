import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Compass,
  FlaskConical,
  GitCompare,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sun,
  AlertTriangle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DATASET } from '@/lib/dataset';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Activity, end: true },
  { to: '/explorer', label: 'Explorer', icon: Compass },
  { to: '/compare', label: 'Compare', icon: GitCompare },
  { to: '/toxins', label: 'Toxins', icon: FlaskConical },
  { to: '/antivenoms', label: 'Antivenoms', icon: ShieldCheck },
  { to: '/sources', label: 'Sources', icon: BookOpen },
  { to: '/contribute', label: 'Add Species', icon: PlusCircle },
];

export function Layout() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('vkb-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('vkb-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)', color: 'var(--ink)' }}>
      {/* Top Header */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{ background: 'var(--bar)', borderColor: 'var(--line)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          <NavLink to="/" className="flex items-center gap-2.5 no-underline shrink-0" style={{ color: 'var(--ink)' }}>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm"
              style={{ background: 'var(--acc)', color: 'var(--acc-ink)' }}
              aria-hidden="true"
            >
              VK
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base leading-tight tracking-tight">
                Venom Knowledge Base
              </div>
              <div className="text-[11px] leading-tight hidden sm:block" style={{ color: 'var(--mute)' }}>
                {DATASET.stats.speciesCount} species · {DATASET.stats.verifiedReferenceCount}/{DATASET.stats.referenceCount} verified refs
              </div>
            </div>
          </NavLink>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium no-underline transition-colors ${
                    isActive ? '' : 'hover:opacity-90'
                  }`
                }
                style={({ isActive }) =>
                  isActive
                    ? { background: 'var(--acc2)', color: 'var(--acc)' }
                    : { color: 'var(--mute)' }
                }
              >
                <Icon size={15} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            className="kb-btn"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>

        {/* Mobile scrollable nav */}
        <nav
          className="lg:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium no-underline shrink-0"
              style={({ isActive }) =>
                isActive
                  ? { background: 'var(--acc2)', color: 'var(--acc)' }
                  : { color: 'var(--mute)' }
              }
            >
              <Icon size={13} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer
        className="border-t py-5 mt-8"
        style={{ borderColor: 'var(--line)', color: 'var(--mute)', background: 'var(--surface)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between text-xs">
          <div className="flex items-start gap-2 max-w-3xl">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" style={{ color: 'var(--warn)' }} />
            <span>
              <strong>Research &amp; educational reference only — not medical advice.</strong> Summaries are paraphrased from cited peer-reviewed sources and verified against PubMed, Europe PMC, and Crossref. Always consult primary literature and emergency medical care for any envenoming.
            </span>
          </div>
          <div className="shrink-0">
            Data compiled: {DATASET.generatedAt.slice(0, 10)}
          </div>
        </div>
      </footer>
    </div>
  );
}
