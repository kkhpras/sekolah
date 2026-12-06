import { useEffect, useState } from 'react';
import MapView from '../components/MapView.jsx';
import ReportForm from '../components/ReportForm.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { api } from '../api';

export default function Home() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLatLng, setSelectedLatLng] = useState(null);

  async function loadReports() {
    setLoading(true);
    setError('');
    try {
      const data = await api.listReports();
      setReports(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const stats = {
    total: reports.length,
    Baru: reports.filter((r) => r.status === 'Baru').length,
    Verifikasi: reports.filter((r) => r.status === 'Verifikasi').length,
    Diproses: reports.filter((r) => r.status === 'Diproses').length,
    Selesai: reports.filter((r) => r.status === 'Selesai').length,
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-navy-100 bg-navy-700 px-5 py-6 text-white shadow-sm sm:px-8 sm:py-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Laporkan kerusakan jalan di sekitarmu
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-navy-100 sm:text-base">
          JalanKita adalah platform pelaporan partisipatif berbasis peta. Tandai lokasi
          kerusakan jalan (lubang, retak, ambles), kirim laporan, dan lacak status
          penanganannya secara transparan.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total laporan', value: stats.total, cls: 'bg-white/10' },
            { label: 'Baru', value: stats.Baru, cls: 'bg-red-500/20 text-red-50' },
            { label: 'Diproses', value: stats.Diproses, cls: 'bg-blue-500/20 text-blue-50' },
            { label: 'Selesai', value: stats.Selesai, cls: 'bg-emerald-500/20 text-emerald-50' },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl px-4 py-3 ${s.cls}`}>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-xs font-medium text-navy-100">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">Peta laporan</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              {[
                ['Baru', 'bg-red-500'],
                ['Verifikasi', 'bg-orange-500'],
                ['Diproses', 'bg-blue-500'],
                ['Selesai', 'bg-emerald-500'],
              ].map(([l, c]) => (
                <span key={l} className="inline-flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${c}`} />
                  {l}
                </span>
              ))}
            </div>
          </div>
          <MapView
            reports={reports}
            onLocationSelect={setSelectedLatLng}
            selectedLatLng={selectedLatLng}
            height="56vh"
          />
          <p className="mt-2 text-xs text-slate-500">
            {reports.length} laporan ditampilkan. Klik penanda untuk detail, atau klik peta untuk
            menentukan lokasi laporan baru.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-navy-700">Formulir Pelaporan</h2>
          <p className="mb-4 mt-0.5 text-xs text-slate-500">
            Isi data lalu tentukan lokasi di peta.
          </p>
          <ReportForm
            latlng={selectedLatLng}
            onLocationSelect={setSelectedLatLng}
            onSubmitted={loadReports}
          />
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-navy-700">Laporan terbaru</h2>
          <button
            type="button"
            onClick={loadReports}
            className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Muat ulang
          </button>
        </div>
        {loading ? (
          <p className="py-6 text-center text-sm text-slate-400">Memuat laporan...</p>
        ) : error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : reports.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">Belum ada laporan.</p>
        ) : (
          <ul className="scroll-thin max-h-96 divide-y divide-slate-100 overflow-y-auto pr-1">
            {reports.map((r) => (
              <li key={r.id} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-navy-700">{r.category}</span>
                    <span className="font-mono text-xs text-slate-400">{r.ticket}</span>
                  </div>
                  {r.description && (
                    <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">{r.description}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(r.created_at).toLocaleString('id-ID')}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
