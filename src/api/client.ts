const TOKEN_KEY = 'ck_auth_token';
const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const API_BASE_URL =
  import.meta.env.PROD && configuredBaseUrl === 'http://localhost:5000'
    ? ''
    : configuredBaseUrl;

export function resolveApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors when unavailable
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (!isFormData && !headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(resolveApiUrl(path), {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach Campus Kart server. Please ensure the backend is running.',
      0
    );
  }

  let data: { success?: boolean; message?: string } & T;
  try {
    data = (await response.json()) as { success?: boolean; message?: string } & T;
  } catch {
    throw new ApiError('Unexpected server response.', response.status);
  }

  if (!response.ok || data.success === false) {
    if (response.status === 401) {
      setAuthToken(null);
    }
    throw new ApiError(data.message || 'Request failed.', response.status);
  }

  return data;
}
