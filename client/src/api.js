const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  getApplications: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/applications${qs ? '?' + qs : ''}`);
  },
  getApplication: (id) => request(`/applications/${id}`),
  createApplication: (data) => request('/applications', { method: 'POST', body: JSON.stringify(data) }),
  updateApplication: (id, data) => request(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteApplication: (id) => request(`/applications/${id}`, { method: 'DELETE' }),

  getSettings: () => request('/settings'),
  updateSetting: (key, value) => request('/settings', { method: 'PUT', body: JSON.stringify({ key, value }) }),

  getGmailStatus: () => request('/gmail/status'),
  getGmailAuthUrl: () => request('/gmail/auth-url'),
  disconnectGmail: () => request('/gmail/disconnect', { method: 'POST' }),
  scanGmail: () => request('/gmail/scan', { method: 'POST' }),

  getOllamaStatus: () => request('/ollama/status'),
};
