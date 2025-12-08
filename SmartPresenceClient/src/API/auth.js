import client from './client';

export async function login({ email, password }) {
  return client.request('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export async function register({ full_name, email, password, role, photo_url }) {
  return client.request('/api/auth/register', {
    method: 'POST',
    body: { full_name, email, password, role, photo_url },
  });
}

export async function refreshToken(refreshToken) {
  return client.request('/api/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
  });
}
