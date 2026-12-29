const API_BASE = ((import.meta.env.VITE_API_URL as string | undefined) || '').replace(/\/+$/, '');

export const TOKEN_KEY = 'smkn1_admin_token';
export const AUTH_EVENT = 'smkn1-auth-changed';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // localStorage tidak tersedia (mis. mode privat) — abaikan
  }
}

/** Beri tahu seluruh instance useAuth bahwa status login berubah. */
export function notifyAuthChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

/** Ubah URL aset relatif (mis. /uploads/xxx.png) menjadi URL yang dapat diakses browser. */
export function resolveAssetUrl(url?: string | null): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  return `${API_BASE}${url.startsWith('/') ? url : `/${url}`}`;
}

async function extractErrorMessage(res: Response): Promise<string> {
  try {
    const text = await res.text();
    if (text) {
      try {
        const data = JSON.parse(text);
        if (data?.error) return String(data.error);
        if (data?.message) return String(data.message);
      } catch {
        if (text.length < 300) return text;
      }
    }
  } catch {
    // abaikan
  }
  return `Permintaan gagal (HTTP ${res.status}).`;
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: BodyInit | Record<string, any> | any[] | null;
}

export async function apiRequest<T = any>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body: rawBody, ...rest } = options;
  const headers = new Headers(rest.headers || {});

  const token = getToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let body: BodyInit | undefined;
  if (rawBody !== undefined && rawBody !== null) {
    if (typeof rawBody === 'string' || rawBody instanceof FormData || rawBody instanceof Blob || rawBody instanceof URLSearchParams) {
      body = rawBody as BodyInit;
    } else {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(rawBody);
    }
  }

  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;

  let res: Response;
  try {
    res = await fetch(url, { ...rest, headers, body });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server API. Pastikan server berjalan (npm run dev).', 0);
  }

  if (!res.ok) {
    // Token kedaluwarsa / tidak valid → bersihkan sesi lokal.
    if (res.status === 401 && token && !path.startsWith('/api/auth/login')) {
      setToken(null);
      notifyAuthChanged();
    }
    const message = await extractErrorMessage(res);
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  if (!text) return null as T;
  return JSON.parse(text) as T;
}

export const api = {
  get: <T = any>(path: string, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T = any>(path: string, body?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T = any>(path: string, body?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T = any>(path: string, body?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T = any>(path: string, body?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'DELETE', body }),
  upload: <T = any>(path: string, formData: FormData) =>
    apiRequest<T>(path, { method: 'POST', body: formData }),
};

export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err ?? 'Terjadi kesalahan.');
}
