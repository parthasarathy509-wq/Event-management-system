import type { ErrorRequestHandler } from 'express';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function positiveInt(value: unknown, field: string): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(400, `${field} must be a positive integer`);
  return n;
}

export function text(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new HttpError(400, `${field} is required`);
  return value.trim();
}

const PG_ERRORS: Record<string, [number, string]> = {
  '23505': [409, 'That record already exists'],
  '23503': [409, 'The record is linked to other data, or a referenced record is missing'],
  '23514': [409, 'The value breaks a database rule, such as seat capacity'],
  '22001': [400, 'A value is too long'],
  '22007': [400, 'Invalid date'],
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const known = PG_ERRORS[error.code];
  const status: number = known?.[0] ?? error.status ?? 500;
  if (status === 500) console.error(error);
  const message = known?.[1] ?? (status === 500 ? 'Internal server error' : error.message);
  res.status(status).json({ error: message });
};
