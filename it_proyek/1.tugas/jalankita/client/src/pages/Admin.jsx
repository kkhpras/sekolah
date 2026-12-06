import { useEffect, useState } from 'react';
import StatusBadge from '../components/StatusBadge.jsx';
import MapView from '../components/MapView.jsx';
import { api } from '../api';

const TOKEN_KEY = 'jalankita_token';
const USER_KEY = 'jalankita_user';
const STATUSES = ['Baru', 'Verifikasi', 'Diproses', 'Selesai'];

export default function Admin() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadAll(t) {
    setLoading(true);
    setError('');
    try {
      const [rep, st] = await Promise.all([api.adminListReports({}, t), api.adminStats(t)]);
      setReports(rep || []);
      setStats(st);
    } catch (err) {
      if (err.status === 401) {
        logout();
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadAll(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setReports([]);
    setStats(null);
  }

  async function changeStatus(report, newStatus) {
    if (newStatus === report.status) return;
    try {
      const updated = await api.adminUpdateStatus(report.id, newStatus, token);
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      // refresh stats
      const st = await api.adminStats(token);
      setStats(st);
    } catch (err) {
      if (err.status === 401) {
        logout();
      } else {
        setError(err.message);
      }
    }
  }

  if (!token) {
    return <LoginPanel onLogin={(t, u) => { localStorage.setItem(TOKEN_KEY, t); localStorage.setItem(USER_KEY, JSON.stringify(u)); setToken(t); setUser(u); }} initialError={error} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-navy-700">Dashboard Admin</h1>
          <p className="text-sm text-slate-500">
            Masuk sebagai <span className="font-medium text-slate-700">{user?.display_name || user?.username}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          Keluar
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <StatsGrid stats={stats} loading={loading} />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-navy-700">Daftar laporan</h2>
        {loading ? (
          <p className="py-6 text-center text-sm text-slate-400">Memuat...</p>
        ) : reports.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">Belum ada laporan.</p>
        ) : (
          <div className="scroll-thin max-h-[28rem] overflow-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-semibold">Tiket</th>
                  <th className="px-3 py-2 font-semibold">Kategori</th>
                  <th className="px-3 py-2 font-semibold">Deskripsi</th>
                  <th className="px-3 py-2 font-semibold">Pelapor</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                  <th className="px-3 py-2 font-semibold">Ubah status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <tr key={r.id} className="align-top hover:bg-slate-50/60">
                    <td className="px-3 py-3 font-mono text-xs text-slate-600">{r.ticket}</td>
                    <td className="px-3 py-3 font-medium text-navy-700">{r.category}</td>
                    <td className="px-3 py-3 text-slate-600">
                      <span className="line-clamp-2 max-w-xs">{r.description || '-'}</span>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{r.reporter_name || '-'}</td>
                    <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-3 py-3">
                      <select
                        value={r.status}
                        onChange={(e) => changeStatus(r, e.target.value)}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
                        aria-label={`Ubah status untuk ${r.ticket}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-navy-700">Peta sebaran laporan</h2>
        <MapView reports={reports} interactive={false} height="44vh" />
      </section>
    </div>
  );
}

function StatsGrid({ stats, loading }) {
  if (loading && !stats) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-100" />
        ))}
      </div>
    );
  }
  if (!stats) return null;

  const cards = [
    { label: 'Total', value: stats.total, cls: 'border-navy-200 bg-navy-50 text-navy-700' },
    { label: 'Baru', value: stats.by_status.find((s) => s.status === 'Baru')?.count || 0, cls: 'border-red-200 bg-red-50 text-red-700' },
    { label: 'Verifikasi', value: stats.by_status.find((s) => s.status === 'Verifikasi')?.count || 0, cls: 'border-orange-200 bg-orange-50 text-orange-700' },
    { label: 'Diproses', value: stats.by_status.find((s) => s.status === 'Diproses')?.count || 0, cls: 'border-blue-200 bg-blue-50 text-blue-700' },
    { label: 'Selesai', value: stats.by_status.find((s) => s.status === 'Selesai')?.count || 0, cls: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-xl border px-4 py-3 ${c.cls}`}>
            <div className="text-2xl font-bold">{c.value}</div>
            <div className="text-xs font-medium opacity-80">{c.label}</div>
          </div>
        ))}
      </div>

      {stats.by_category && stats.by_category.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-semibold text-navy-700">Laporan per kategori</h2>
          <div className="flex flex-wrap gap-2">
            {stats.by_category.map((c) => {
              const max = Math.max(...stats.by_category.map((x) => x.count), 1);
              const pct = Math.round((c.count / max) * 100);
              return (
                <div key={c.category} className="min-w-[140px] flex-1">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-slate-600">{c.category}</span>
                    <span className="font-bold text-navy-700">{c.count}</span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-accent-500" style={{ width: pct + '%' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

function LoginPanel({ onLogin, initialError }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError || '');

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.adminLogin({ username, password });
      onLogin(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-navy-700">Login Admin</h1>
        <p className="mt-1 text-sm text-slate-500">
          Masuk untuk mengelola dan memperbarui status laporan.
        </p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="a-user" className="block text-sm font-medium text-slate-700">Username</label>
            <input
              id="a-user"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
            />
          </div>
          <div>
            <label htmlFor="a-pass" className="block text-sm font-medium text-slate-700">Password</label>
            <input
              id="a-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
            />
          </div>
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-navy-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
          >
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>
      </section>
    </div>
  );
}
