import { z } from 'zod';

export const idParam = z.coerce.number({ error: 'must be a number' }).int('must be a whole number').positive('must be greater than 0');

// Format YYYY-MM-DD dan harus tanggal yang benar-benar ada (2026-02-30 ditolak)
export const tanggal = z.iso.date({ error: 'tanggalKelas must use YYYY-MM-DD format, e.g. 2026-12-07' })
  .refine(function isRealDate(value) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'tanggalKelas is not a valid date');

export const jam = z.string({ error: 'jamKelas is required' })
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'jamKelas must use HH:mm format, e.g. 08:00');

export function requiredText(field: string) {
  return z.string({ error: `${field} is required and must be text` }).trim().min(1, `${field} cannot be empty`);
}
