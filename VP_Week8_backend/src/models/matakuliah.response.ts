import { Kelas, Mahasiswa, MataKuliah } from '@prisma/client';
import { MahasiswaResponse, toMahasiswaResponse } from './mahasiswa.response';

export interface MataKuliahResponse {
  id: number;
  nama: string;
  kode: string;
  namaDosen: string;
  imageUrl: string;
}

export interface MataKuliahWithMahasiswaResponse extends MataKuliahResponse {
  mahasiswa: MahasiswaResponse[];
}

export function toMataKuliahResponse(mataKuliah: MataKuliah): MataKuliahResponse {
  return {
    id: mataKuliah.id,
    nama: mataKuliah.nama,
    kode: mataKuliah.kode,
    namaDosen: mataKuliah.namaDosen,
    imageUrl: mataKuliah.imageUrl,
  };
}

// Satu mahasiswa bisa punya beberapa baris kelas (jadwal) di mata kuliah yang sama,
// tapi di daftar peserta cukup ditampilkan sekali.
export function toMataKuliahWithMahasiswaResponse(
  mataKuliah: MataKuliah & { kelas: (Kelas & { mahasiswa: Mahasiswa })[] },
): MataKuliahWithMahasiswaResponse {
  const peserta = new Map<number, MahasiswaResponse>();
  for (const kelas of mataKuliah.kelas) {
    if (!peserta.has(kelas.mahasiswa.id)) {
      peserta.set(kelas.mahasiswa.id, toMahasiswaResponse(kelas.mahasiswa));
    }
  }
  return { ...toMataKuliahResponse(mataKuliah), mahasiswa: [...peserta.values()] };
}
