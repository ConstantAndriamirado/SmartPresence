import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const instance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

async function request(path, { method = 'GET', body, token, headers = {} } = {}) {
  try {
    const config = { method, url: path, headers: { ...headers } };
    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (body) config.data = body;

    const res = await instance.request(config);
    return res.data;
  } catch (err) {
    // Normalize axios errors to throw a readable Error
    if (err.response) {
      const data = err.response.data || {};
      const message = data.error || data.message || JSON.stringify(data) || err.response.statusText;
      throw new Error(message);
    }
    throw new Error(err.message || 'Network error');
  }
}

export default { request, instance };
