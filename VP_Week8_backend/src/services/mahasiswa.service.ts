import type { Kelas } from '@prisma/client';
import { prisma } from '../prisma';
import type { z } from 'zod';
import type { enroll, mahasiswa, updateMahasiswa } from '../validations/mahasiswa.validation';

export type EnrollResult = { ok: false; error: string } | { ok: true; kelas: Kelas };

export const mahasiswaService = {
  list() {
    return prisma.mahasiswa.findMany({ orderBy: { id: 'asc' } });
  },
  create(data: z.infer<typeof mahasiswa>) {
    return prisma.mahasiswa.create({ data });
  },
  update(id: number, data: z.infer<typeof updateMahasiswa>) {
    return prisma.mahasiswa.update({ where: { id }, data });
  },
  remove(id: number) {
    // Baris di tabel kelas ikut terhapus karena FK memakai ON DELETE CASCADE
    return prisma.mahasiswa.delete({ where: { id } });
  },
  async enroll(mahasiswaId: number, data: z.infer<typeof enroll>): Promise<EnrollResult> {
    const [mahasiswa, mataKuliah] = await Promise.all([
      prisma.mahasiswa.findUnique({ where: { id: mahasiswaId } }),
      prisma.mataKuliah.findUnique({ where: { id: data.matakuliahId } }),
    ]);
    if (!mahasiswa) {
      return { ok: false, error: 'Mahasiswa not found' };
    }
    if (!mataKuliah) {
      return { ok: false, error: 'Mata kuliah not found' };
    }
    const kelas = await prisma.kelas.create({
      data: {
        mahasiswaId,
        matakuliahId: data.matakuliahId,
        tanggalKelas: new Date(`${data.tanggalKelas}T00:00:00.000Z`),
        jamKelas: data.jamKelas,
      },
    });
    return { ok: true, kelas };
  },
};
