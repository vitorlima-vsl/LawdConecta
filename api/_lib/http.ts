import type { VercelRequest, VercelResponse } from '@vercel/node';

export function setCommonHeaders(res: VercelResponse): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
}

export function sendJson(
  res: VercelResponse,
  status: number,
  payload: unknown
): void {
  setCommonHeaders(res);
  res.status(status).json(payload);
}

export function sendError(
  res: VercelResponse,
  status: number,
  message: string,
  details?: unknown
): void {
  setCommonHeaders(res);
  res.status(status).json({
    error: message,
    ...(details ? { details } : {}),
  });
}

export function parseRequestBody<T>(req: VercelRequest): T {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as T;
  }
  return req.body as T;
}

export function getParam(req: VercelRequest, name: string): string {
  const raw = req.query[name];
  if (Array.isArray(raw)) return raw[0] ?? '';
  return typeof raw === 'string' ? raw : '';
}
