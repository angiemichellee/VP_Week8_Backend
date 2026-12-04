import { z } from 'zod';
import { idParam, jam, requiredText, tanggal } from './common.validation';

export const mahasiswa = z.object({
  nama: requiredText('nama').max(100, 'nama is too long (max 100 characters)'),
  nim: requiredText('nim').regex(/^\d+$/, 'nim must contain digits only').max(20, 'nim is too long (max 20 digits)'),
}).strict();
export const updateMahasiswa = mahasiswa.partial().refine(function hasFields(input) {
  return Object.keys(input).length > 0;
}, 'Send at least one field: nama or nim');
export const enroll = z.object({
  matakuliahId: idParam,
  tanggalKelas: tanggal,
  jamKelas: jam,
}).strict();
