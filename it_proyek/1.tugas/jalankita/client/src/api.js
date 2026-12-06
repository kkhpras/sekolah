// Tiny fetch wrapper around the relative /api base (proxied to Express by Vite,
// or same-origin in production). Uses the native fetch API (NO axios).

const BASE = '/api';

async function request(path, options = {}) {
  const { method = 'GET', body, token, headers = {} } = options;
  const finalHeaders = { ...headers };
  if (token) finalHeaders.Authorization = `Bearer ${token}`;

  const init = { method, headers: finalHeaders };
  if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(BASE + path, init);
  } catch (err) {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend berjalan.');
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const msg = (data && data.error) || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function buildQuery(params) {
  if (!params) return '';
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') usp.set(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : '';
}

export const api = {
  // public
  listReports: (filters) => request('/reports' + buildQuery(filters)),
  getReport: (id) => request('/reports/' + encodeURIComponent(id)),
  trackReport: (ticket) => request('/reports/track/' + encodeURIComponent(ticket)),
  createReport: (payload) => request('/reports', { method: 'POST', body: payload }),

  // admin (JWT)
  adminLogin: (payload) => request('/admin/login', { method: 'POST', body: payload }),
  adminListReports: (filters, token) => request('/admin/reports' + buildQuery(filters), { token }),
  adminUpdateStatus: (id, status, token) =>
    request('/admin/reports/' + encodeURIComponent(id) + '/status', {
      method: 'PATCH',
      body: { status },
      token,
    }),
  adminStats: (token) => request('/admin/stats', { token }),
};
