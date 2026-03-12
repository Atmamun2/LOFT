/**
 * LOFT API client.
 * All requests go to /api/v1 (proxied to Flask:5000 by Vite).
 * The JWT token is read from localStorage and attached automatically.
 */

const BASE = '/api/v1';

function token() {
  return localStorage.getItem('loft_token') || '';
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token()) headers['Authorization'] = `Bearer ${token()}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'API error'), { status: res.status, data });
  return data;
}

export const api = {
  // ── Auth ──────────────────────────────────────────────────────────────
  login:    (username, password)         => request('POST', '/auth/login',    { username, password }),
  register: (username, email, password)  => request('POST', '/auth/register', { username, email, password }),
  me:       ()                           => request('GET',  '/auth/me'),

  // ── Transactions ──────────────────────────────────────────────────────
  getTransactions:    ()        => request('GET',    '/transactions'),
  createTransaction:  (body)    => request('POST',   '/transactions', body),
  updateTransaction:  (id, body)=> request('PUT',    `/transactions/${id}`, body),
  deleteTransaction:  (id)      => request('DELETE', `/transactions/${id}`),

  // ── Financial Statements ──────────────────────────────────────────────
  getStatements: () => request('GET', '/statements'),
};
