import { supabase } from './supabase';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3333').replace(/\/$/, '');

// Wrapper do Fetch API: adiciona o token do usuário logado e trata erros.
async function request(path, { method = 'GET', body, params } = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const query = params
    ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null))
    : '';

  let response;
  try {
    response = await fetch(`${API_URL}${path}${query}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está no ar.');
  }

  if (response.status === 204) return null;

  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) await supabase.auth.signOut();
    throw new Error(json.error || 'Erro na requisição.');
  }
  return json;
}

export const transactionsApi = {
  list: (filters) => request('/api/transactions', { params: filters }),
  summary: () => request('/api/transactions/summary'),
  create: (data) => request('/api/transactions', { method: 'POST', body: data }),
  update: (id, data) => request(`/api/transactions/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/api/transactions/${id}`, { method: 'DELETE' }),
};

export const categoriesApi = {
  list: () => request('/api/categories'),
  create: (data) => request('/api/categories', { method: 'POST', body: data }),
  update: (id, data) => request(`/api/categories/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),
};

export const currencyApi = {
  quotes: () => request('/api/currency/quotes'),
  convert: (from, to, amount) => request('/api/currency/convert', { params: { from, to, amount } }),
};
