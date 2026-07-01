import { API_URL } from '../config';
import { store } from '../store';
import { setCredentials, logout } from '../store/slices/authSlice';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function refreshTokens(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) {
    throw new Error('Refresh failed');
  }
  return response.json();
}

export async function requestWithAuth<T>(path: string, options: RequestInit = {}): Promise<T> {
  const authState = store.getState().auth;
  let token = authState.token;
  const refreshToken = authState.refreshToken;

  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (response.status === 401 && refreshToken) {
    try {
      // Attempt token refresh
      const credentials = await refreshTokens(refreshToken);
      store.dispatch(setCredentials({
        user: authState.user!,
        token: credentials.token,
        refreshToken: credentials.refreshToken,
      }));
      
      // Retry request with new token
      headers.set('Authorization', `Bearer ${credentials.token}`);
      response = await fetch(`${API_URL}${path}`, { ...options, headers });
    } catch (e) {
      // Refresh failed, clear session and log out
      store.dispatch(logout());
      throw new ApiError(401, 'Session expired. Please log in again.');
    }
  }

  const text = await response.text();
  let data: any = {};
  try {
    if (text) {
      data = JSON.parse(text);
    }
  } catch (e) {
    // If not valid JSON, use raw text or empty
    data = { message: text };
  }

  if (!response.ok) {
    throw new ApiError(response.status, data.error || data.message || 'Request failed.');
  }

  return data;
}
