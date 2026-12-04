import { prisma } from '../prisma';
import type { z } from 'zod';
import type { mataKuliah, updateMataKuliah } from '../validations/matakuliah.validation';

export const mataKuliahService = {
  listWithMahasiswa() {
    return prisma.mataKuliah.findMany({
      orderBy: { id: 'asc' },
      include: { kelas: { include: { mahasiswa: true }, orderBy: { mahasiswaId: 'asc' } } },
    });
  },
  jadwal(id: number) {
    return prisma.mataKuliah.findUnique({
      where: { id },
      include: {
        kelas: {
          include: { mahasiswa: true },
          orderBy: [{ tanggalKelas: 'asc' }, { jamKelas: 'asc' }, { mahasiswaId: 'asc' }],
        },
      },
    });
  },
  create(data: z.infer<typeof mataKuliah>) {
    return prisma.mataKuliah.create({ data });
  },
  update(id: number, data: z.infer<typeof updateMataKuliah>) {
    return prisma.mataKuliah.update({ where: { id }, data });
  },
  remove(id: number) {
    return prisma.mataKuliah.delete({ where: { id } });
  },
};
