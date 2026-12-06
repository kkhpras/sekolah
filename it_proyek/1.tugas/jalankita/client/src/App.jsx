import { useEffect, useState } from 'react';
import Home from './pages/Home.jsx';
import Track from './pages/Track.jsx';
import Admin from './pages/Admin.jsx';

const NAV = [
  { href: '#/', label: 'Beranda' },
  { href: '#/track', label: 'Lacak Tiket' },
  { href: '#/admin', label: 'Admin' },
];

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash || '#/');
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash.replace(/^#/, '') || '/';
}

function activeClass(current, href) {
  const target = href.replace(/^#/, '') || '/';
  return current === target || (target !== '/' && current.startsWith(target))
    ? 'text-white'
    : 'text-navy-100 hover:text-white';
}

export default function App() {
  const route = useHashRoute();

  let page;
  let active = '/';
  if (route.startsWith('/track')) {
    page = <Track />;
    active = '/track';
  } else if (route.startsWith('/admin')) {
    page = <Admin />;
    active = '/admin';
  } else {
    page = <Home />;
    active = '/';
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-[1100] border-b border-navy-800 bg-navy-700 text-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <a href="#/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white" aria-hidden="true">
                <path d="M12 21s-7-7.5-7-12a7 7 0 1 1 14 0c0 4.5-7 12-7 12z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                <circle cx="12" cy="9" r="2.5" fill="currentColor" />
              </svg>
            </span>
            <span className="text-lg font-bold tracking-tight">
              Jalan<span className="text-accent-300">Kita</span>
            </span>
          </a>
          <nav className="flex items-center gap-1 sm:gap-4" aria-label="Navigasi utama">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition ${activeClass(
                  active,
                  n.href
                )}`}
                aria-current={active === (n.href.replace(/^#/, '') || '/') ? 'page' : undefined}
              >
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{page}</main>

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 text-center text-xs text-slate-500">
          JalanKita &copy; 2026 &middot; WebGIS partisipatif untuk pelaporan kerusakan jalan &middot;
          Peta &copy; kontributor OpenStreetMap
        </div>
      </footer>
    </div>
  );
}
