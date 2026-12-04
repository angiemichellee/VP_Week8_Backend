import { z } from 'zod';
import { requiredText } from './common.validation';

export const mataKuliah = z.object({
  nama: requiredText('nama').max(100, 'nama is too long (max 100 characters)'),
  kode: requiredText('kode').max(20, 'kode is too long (max 20 characters)'),
  namaDosen: requiredText('namaDosen').max(100, 'namaDosen is too long (max 100 characters)'),
  imageUrl: z.url({ error: 'imageUrl must be a valid URL, e.g. https://example.com/image.png' }),
}).strict();
export const updateMataKuliah = mataKuliah.partial().refine(function hasFields(input) {
  return Object.keys(input).length > 0;
}, 'Send at least one field: nama, kode, namaDosen or imageUrl');
