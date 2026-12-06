const STATUS_STYLES = {
  Baru: 'bg-red-100 text-red-700 border border-red-200',
  Verifikasi: 'bg-orange-100 text-orange-700 border border-orange-200',
  Diproses: 'bg-blue-100 text-blue-700 border border-blue-200',
  Selesai: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
};

const STATUS_DOT = {
  Baru: 'bg-red-500',
  Verifikasi: 'bg-orange-500',
  Diproses: 'bg-blue-500',
  Selesai: 'bg-emerald-500',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border border-slate-200';
  const dot = STATUS_DOT[status] || 'bg-slate-400';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status || 'Tidak diketahui'}
    </span>
  );
}
