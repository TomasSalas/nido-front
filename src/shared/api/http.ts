const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export const AUTH_TOKEN_KEY = 'nido_auth_token';
export const REFRESH_TOKEN_KEY = 'nido_refresh_token';

const NON_REFRESHABLE_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/logout',
]);

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.name = 'ApiError';
  }
}

type TokenListener = (tokens: { token: string | null; refreshToken: string | null }) => void;
const tokenListeners = new Set<TokenListener>();

export function subscribeTokenChanges(listener: TokenListener): () => void {
  tokenListeners.add(listener);
  return () => tokenListeners.delete(listener);
}

function notifyTokenListeners(token: string | null, refreshToken: string | null): void {
  for (const listener of tokenListeners) {
    listener({ token, refreshToken });
  }
}

export function setAuthTokens(token: string, refreshToken: string): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  notifyTokenListeners(token, refreshToken);
}

export function clearAuthTokens(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  notifyTokenListeners(null, null);
}

export function getAccessToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

let inflightRefresh: Promise<string | null> | null = null;

async function performSilentRefresh(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearAuthTokens();
    return null;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      clearAuthTokens();
      return null;
    }

    const data = (await response.json()) as { token: string; refreshToken: string };
    setAuthTokens(data.token, data.refreshToken);
    return data.token;
  } catch {
    return null;
  }
}

function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (!inflightRefresh) {
    inflightRefresh = performSilentRefresh().finally(() => {
      inflightRefresh = null;
    });
  }
  return inflightRefresh;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  skipRefresh?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = options.token ?? getAccessToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (
    response.status === 401 &&
    !options.skipRefresh &&
    !NON_REFRESHABLE_PATHS.has(path) &&
    getRefreshToken()
  ) {
    const nextToken = await refreshAccessTokenSingleFlight();
    if (nextToken) {
      return apiRequest<T>(path, {
        ...options,
        token: nextToken,
        skipRefresh: true,
      });
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json().catch(() => null)) as
    | { error?: { code?: string; message?: string } }
    | T
    | null;

  if (!response.ok) {
    const errorObj = (data as { error?: { code?: string; message?: string } } | null)?.error;
    throw new ApiError(
      response.status,
      errorObj?.code ?? 'REQUEST_FAILED',
      errorObj?.message ?? 'No pudimos completar la solicitud. Intenta nuevamente.',
    );
  }

  return data as T;
}
