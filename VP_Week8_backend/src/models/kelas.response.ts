import { Kelas, Mahasiswa } from '@prisma/client';
import { MahasiswaResponse, toMahasiswaResponse } from './mahasiswa.response';

export interface KelasResponse {
  id: number;
  matakuliahId: number;
  mahasiswaId: number;
  tanggalKelas: string;
  jamKelas: string;
}

export interface JadwalResponse {
  id: number;
  tanggalKelas: string;
  jamKelas: string;
  mahasiswa: MahasiswaResponse;
}

// Kolom DATE dibaca Prisma sebagai tengah malam UTC, jadi ambil bagian tanggalnya saja
export function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function toKelasResponse(kelas: Kelas): KelasResponse {
  return {
    id: kelas.id,
    matakuliahId: kelas.matakuliahId,
    mahasiswaId: kelas.mahasiswaId,
    tanggalKelas: toDateString(kelas.tanggalKelas),
    jamKelas: kelas.jamKelas,
  };
}

export function toJadwalResponse(kelas: Kelas & { mahasiswa: Mahasiswa }): JadwalResponse {
  return {
    id: kelas.id,
    tanggalKelas: toDateString(kelas.tanggalKelas),
    jamKelas: kelas.jamKelas,
    mahasiswa: toMahasiswaResponse(kelas.mahasiswa),
  };
}
