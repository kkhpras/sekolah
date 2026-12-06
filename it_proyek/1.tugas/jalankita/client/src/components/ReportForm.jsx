import { useState } from 'react';
import { api } from '../api';

const CATEGORIES = ['Lubang', 'Retak', 'Ambles', 'Pothole', 'Lainnya'];

export default function ReportForm({ latlng, onLocationSelect, onSubmitted }) {
  const [form, setForm] = useState({
    category: 'Lubang',
    description: '',
    reporter_name: '',
    photo_url: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function useMyLocation() {
    setError('');
    if (!('geolocation' in navigator)) {
      setError('Browser ini tidak mendukung geolokasi.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        onLocationSelect({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setError('Gagal mengambil lokasi: ' + err.message),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!latlng || !Number.isFinite(latlng.lat) || !Number.isFinite(latlng.lng)) {
      setError('Pilih lokasi di peta atau gunakan lokasi Anda terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.createReport({
        category: form.category,
        description: form.description.trim() || null,
        reporter_name: form.reporter_name.trim() || null,
        photo_url: form.photo_url.trim() || null,
        lat: latlng.lat,
        lng: latlng.lng,
      });
      setResult(created);
      onSubmitted && onSubmitted(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-emerald-800">Laporan berhasil dikirim!</h3>
            <p className="mt-1 text-sm text-emerald-700">
              Simpan nomor tiket berikut untuk melacak status laporan Anda.
            </p>
            <div className="mt-3 inline-block rounded-lg border border-emerald-300 bg-white px-4 py-2 font-mono text-lg font-bold tracking-wider text-emerald-900">
              {result.ticket}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setForm({ category: 'Lubang', description: '', reporter_name: '', photo_url: '' });
                }}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                Buat laporan lain
              </button>
              <a
                href={'#/track?ticket=' + encodeURIComponent(result.ticket)}
                className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
              >
                Lacak tiket ini
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="r-category" className="block text-sm font-medium text-slate-700">
          Kategori kerusakan <span className="text-red-600">*</span>
        </label>
        <select
          id="r-category"
          value={form.category}
          onChange={update('category')}
          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="r-desc" className="block text-sm font-medium text-slate-700">
          Deskripsi
        </label>
        <textarea
          id="r-desc"
          value={form.description}
          onChange={update('description')}
          rows={3}
          placeholder="Contoh: lubang sedalam 20cm di jalur kiri, dekat lampu merah."
          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
        />
      </div>

      <div>
        <label htmlFor="r-name" className="block text-sm font-medium text-slate-700">
          Nama pelapor (opsional)
        </label>
        <input
          id="r-name"
          type="text"
          value={form.reporter_name}
          onChange={update('reporter_name')}
          placeholder="Boleh dikosongkan"
          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
        />
      </div>

      <div>
        <label htmlFor="r-photo" className="block text-sm font-medium text-slate-700">
          URL foto (opsional)
        </label>
        <input
          id="r-photo"
          type="text"
          value={form.photo_url}
          onChange={update('photo_url')}
          placeholder="https://...  (tautan bukti foto)"
          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-slate-600">
            Lokasi:{' '}
            <span className="font-mono text-slate-800">
              {latlng ? `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}` : 'belum dipilih'}
            </span>
          </span>
          <button
            type="button"
            onClick={useMyLocation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-navy-200 bg-white px-3 py-1.5 text-sm font-medium text-navy-700 transition hover:bg-navy-50"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Gunakan lokasi saya
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Klik peta untuk menandai lokasi, atau tekan tombol di atas untuk menggunakan lokasi perangkat Anda.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-accent-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Mengirim laporan...' : 'Kirim Laporan'}
      </button>
    </form>
  );
}
