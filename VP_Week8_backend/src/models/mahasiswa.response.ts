import { Mahasiswa } from '@prisma/client';

export interface MahasiswaResponse {
  id: number;
  nama: string;
  nim: string;
}

export function toMahasiswaResponse(mahasiswa: Mahasiswa): MahasiswaResponse {
  return { id: mahasiswa.id, nama: mahasiswa.nama, nim: mahasiswa.nim };
}
