import { useEffect, useState } from 'react';
import StatusBadge from '../components/StatusBadge.jsx';
import { api } from '../api';

const STAGES = ['Baru', 'Verifikasi', 'Diproses', 'Selesai'];

function parseTicketFromHash() {
  const h = window.location.hash || '';
  const qIndex = h.indexOf('?');
  if (qIndex < 0) return '';
  const params = new URLSearchParams(h.slice(qIndex + 1));
  return params.get('ticket') || '';
}

export default function Track() {
  const [ticket, setTicket] = useState(() => parseTicketFromHash());
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function track(value) {
    const t = (value || ticket || '').trim();
    if (!t) {
      setError('Masukkan nomor tiket terlebih dahulu.');
      return;
    }
    setLoading(true);
    setError('');
    setSearched(true);
    setResult(null);
    try {
      const data = await api.trackReport(t);
      setResult(data);
      setTicket(t);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // auto-track when arriving via ?ticket=... link from the form success card
  useEffect(() => {
    const t = parseTicketFromHash();
    if (t) track(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentStage = result ? STAGES.indexOf(result.status) : -1;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h1 className="text-xl font-bold text-navy-700">Lacak Laporan</h1>
        <p className="mt-1 text-sm text-slate-500">
          Masukkan nomor tiket yang Anda terima saat mengirim laporan (format
          <span className="font-mono"> JK-YYYYMMDD-XXXX</span>).
        </p>
        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            track();
          }}
        >
          <input
            type="text"
            value={ticket}
            onChange={(e) => setTicket(e.target.value)}
            placeholder="JK-20261122-0001"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm shadow-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
            aria-label="Nomor tiket"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-navy-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
          >
            {loading ? 'Mencari...' : 'Lacak'}
          </button>
        </form>
        {error && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      {result && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="font-mono text-sm text-slate-500">{result.ticket}</div>
              <h2 className="text-lg font-bold text-navy-700">{result.category}</h2>
              {result.description && (
                <p className="mt-1 max-w-2xl text-sm text-slate-600">{result.description}</p>
              )}
            </div>
            <StatusBadge status={result.status} />
          </div>

          <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div className="flex gap-2">
              <dt className="text-slate-500">Pelapor:</dt>
              <dd className="font-medium text-slate-800">{result.reporter_name || '-'}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-slate-500">Dilaporkan:</dt>
              <dd className="font-medium text-slate-800">
                {new Date(result.created_at).toLocaleString('id-ID')}
              </dd>
            </div>
            {result.geom && Array.isArray(result.geom.coordinates) && (
              <div className="flex gap-2">
                <dt className="text-slate-500">Lokasi:</dt>
                <dd className="font-medium text-slate-800">
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${result.geom.coordinates[1]}&mlon=${result.geom.coordinates[0]}#map=18/${result.geom.coordinates[1]}/${result.geom.coordinates[0]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent-600 underline-offset-2 hover:underline"
                  >
                    {result.geom.coordinates[1].toFixed(5)}, {result.geom.coordinates[0].toFixed(5)}
                  </a>
                </dd>
              </div>
            )}
            {result.photo_url && (
              <div className="flex gap-2">
                <dt className="text-slate-500">Foto:</dt>
                <dd>
                  <a
                    href={result.photo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent-600 underline-offset-2 hover:underline"
                  >
                    Lihat foto
                  </a>
                </dd>
              </div>
            )}
          </dl>

          {/* Status timeline */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-700">Status penanganan</h3>
            <ol className="mt-3 grid grid-cols-4 gap-2">
              {STAGES.map((s, i) => {
                const done = i < currentStage;
                const active = i === currentStage;
                return (
                  <li key={s} className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold ${
                        done
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : active
                          ? 'border-navy-600 bg-navy-600 text-white ring-4 ring-navy-100'
                          : 'border-slate-200 bg-white text-slate-400'
                      }`}
                    >
                      {done ? (
                        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                          <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </div>
                    <span
                      className={`mt-1.5 text-[11px] font-medium sm:text-xs ${
                        active ? 'text-navy-700' : done ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {s}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-xs text-slate-500">
              Catatan: timeline menampilkan tahap saat ini. Riwayat perubahan status dapat
              dilihat pada dashboard admin.
            </p>
          </div>
        </section>
      )}

      {!result && !loading && !error && searched && (
        <p className="text-sm text-slate-400">Belum ada hasil. Masukkan nomor tiket di atas.</p>
      )}
    </div>
  );
}
