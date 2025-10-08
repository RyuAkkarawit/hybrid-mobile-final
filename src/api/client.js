import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra || Constants?.manifest?.extra || {};
const BASE_URL = extra.CIS_API_BASE || 'https://cis.kku.ac.th/api/classroom';
const API_KEY = extra.CIS_API_KEY || '';

export function setApiKey(key) {
  // for runtime override if needed
  if (key) {
    const cfg = (Constants.expoConfig = Constants.expoConfig || { extra: {} });
    cfg.extra = cfg.extra || {};
    cfg.extra.CIS_API_KEY = key;
  }
}

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': (Constants.expoConfig?.extra?.CIS_API_KEY || extra.CIS_API_KEY || API_KEY),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch (e) {
    json = { raw: text };
  }
  if (!res.ok) {
    const message = json?.error || res.statusText || 'Request failed';
    throw new Error(`${res.status} ${message}`);
  }
  return json;
}

export const api = {
  signin: ({ email, password }) =>
    request('/signin', { method: 'POST', body: { email, password } }),
  profile: (token) => request('/profile', { token }),
  getStatuses: (token) => request('/status', { token }),
  createStatus: (token, content) => request('/status', { method: 'POST', token, body: { content } }),
  like: (token, statusId) => request('/like', { method: 'POST', token, body: { statusId } }),
  unlike: (token, statusId) => request('/unlike', { method: 'DELETE', token, body: { statusId } }),
  comment: (token, statusId, content) => request('/comment', { method: 'POST', token, body: { statusId, content } }),
  getClassMembers: (token, year) => request(`/class/${encodeURIComponent(String(year))}`, { token }),
};
