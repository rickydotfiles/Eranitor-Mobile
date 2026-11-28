import axios, { type AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { API_URL, USE_DEMO } from '../config';
import { useSession } from '../stores/session';
import { demoRequest } from './demo';
import type { LoginResponse } from './types';

/**
 * Render's free tier can take ~30–60 s to wake up. The web client has no
 * explicit timeout, so the mobile client must be just as patient on the first
 * request of the day.
 */
const REQUEST_TIMEOUT_MS = 60_000;

const http = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

http.interceptors.request.use((config) => {
  const token = useSession.getState().accessToken;
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

function isAuthEndpoint(url = ''): boolean {
  return /\/auth\/(login|register|refresh)\b/.test(url);
}

function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = useSession.getState().refreshToken;
      if (!refreshToken) throw new Error('Sessão expirada.');
      // Bare axios on purpose: the interceptor must not recurse.
      const response = await axios.post<LoginResponse>(
        `${API_URL}/auth/refresh`,
        null,
        {
          headers: { Authorization: `Bearer ${refreshToken}` },
          timeout: REQUEST_TIMEOUT_MS,
        },
      );
      const data = response.data;
      await useSession.getState().setTokens(data.token, data.refreshToken, data.usuario);
      return data.token;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const status = error.response?.status;

    if (
      !original ||
      status !== 401 ||
      original._retried ||
      isAuthEndpoint(original.url) ||
      !useSession.getState().refreshToken
    ) {
      throw error;
    }

    original._retried = true;
    try {
      const token = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${token}`;
      return await http.request(original);
    } catch {
      await useSession.getState().signOut();
      throw error;
    }
  },
);

/**
 * Single entry point for every network call. In demo mode the request is
 * served by an in-memory fixture store instead of hitting the network.
 */
export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  if (USE_DEMO) {
    return demoRequest<T>(config);
  }
  const response = await http.request<T>(config);
  return response.data;
}

export { http };
