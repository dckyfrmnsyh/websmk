import type { NextFunction, Request, RequestHandler, Response } from 'express';

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

/** Bungkus handler async agar error otomatis diteruskan ke error middleware Express. */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown> | unknown
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function camelToSnake(key: string): string {
  return key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}

export function snakeToCamel(key: string): string {
  return key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}

/**
 * Ubah key level-atas dari camelCase ke snake_case (untuk response JSON
 * yang dikonsumsi frontend). Nilai nested (JSON) dibiarkan apa adanya.
 */
export function snakeKeys<T extends Record<string, any>>(obj: T): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) continue;
    out[camelToSnake(key)] = value instanceof Date ? value.toISOString() : value;
  }
  return out;
}

/**
 * Ubah key level-atas dari snake_case ke camelCase (untuk body request).
 * Nilai nested (JSON) dibiarkan apa adanya.
 */
export function camelizeShallow(body: unknown): Record<string, any> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {};
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(body as Record<string, any>)) {
    out[snakeToCamel(key)] = value;
  }
  return out;
}

export function toInt(value: unknown, fallback: number): number {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export function toBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1 || value === '1') return true;
  if (value === 'false' || value === 0 || value === '0') return false;
  return fallback;
}

/** Kembalikan Date bila valid, undefined bila field tidak dikirim, null bila kosong. */
export function parseOptionalDate(value: unknown): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, 'Format tanggal tidak valid.');
  }
  return date;
}

export function normalizeStatus(value: unknown, fallback: 'draft' | 'published' | 'archived' = 'published') {
  const status = String(value ?? '').toLowerCase();
  if (status === 'draft' || status === 'published' || status === 'archived') return status;
  return fallback;
}
