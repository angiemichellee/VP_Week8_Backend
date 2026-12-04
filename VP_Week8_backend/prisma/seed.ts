import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const tanggal = (value: string) => new Date(`${value}T00:00:00.000Z`);

async function main() {
  // Kosongkan tabel dan reset auto-increment supaya ID selalu mulai dari 1
  // (seed bisa dijalankan ulang dan ID di Postman collection tetap cocok)
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "kelas", "mahasiswa", "matakuliah" RESTART IDENTITY CASCADE');

  const vp = await prisma.mataKuliah.create({
    data: {
      nama: 'Visual Programming',
      kode: 'VP001',
      namaDosen: 'Budi Santoso',
      imageUrl: 'https://picsum.photos/seed/vp/400/300',
    },
  });
  const webdev = await prisma.mataKuliah.create({
    data: {
      nama: 'Web Development',
      kode: 'WD001',
      namaDosen: 'Siti Rahma',
      imageUrl: 'https://picsum.photos/seed/webdev/400/300',
    },
  });

  const andi = await prisma.mahasiswa.create({ data: { nama: 'Andi Pratama', nim: '0706012410001' } });
  const bella = await prisma.mahasiswa.create({ data: { nama: 'Bella Kurnia', nim: '0706012410002' } });
  const citra = await prisma.mahasiswa.create({ data: { nama: 'Citra Lestari', nim: '0706012410003' } });
  const dimas = await prisma.mahasiswa.create({ data: { nama: 'Dimas Saputra', nim: '0706012410004' } });
  const eka = await prisma.mahasiswa.create({ data: { nama: 'Eka Wijaya', nim: '0706012410005' } });

  await prisma.kelas.createMany({
    data: [
      // Visual Programming: Andi & Bella
      { matakuliahId: vp.id, mahasiswaId: andi.id, tanggalKelas: tanggal('2026-12-07'), jamKelas: '08:00' },
      { matakuliahId: vp.id, mahasiswaId: bella.id, tanggalKelas: tanggal('2026-12-07'), jamKelas: '08:00' },
      // Web Development: Citra & Dimas
      { matakuliahId: webdev.id, mahasiswaId: citra.id, tanggalKelas: tanggal('2026-12-08'), jamKelas: '10:30' },
      { matakuliahId: webdev.id, mahasiswaId: dimas.id, tanggalKelas: tanggal('2026-12-08'), jamKelas: '10:30' },
      // Eka ikut kedua mata kuliah (VP dua kali pertemuan untuk contoh jadwal)
      { matakuliahId: vp.id, mahasiswaId: eka.id, tanggalKelas: tanggal('2026-12-07'), jamKelas: '08:00' },
      { matakuliahId: vp.id, mahasiswaId: eka.id, tanggalKelas: tanggal('2026-12-14'), jamKelas: '08:00' },
      { matakuliahId: webdev.id, mahasiswaId: eka.id, tanggalKelas: tanggal('2026-12-08'), jamKelas: '10:30' },
    ],
  });

  console.log('Seed selesai: 2 mata kuliah, 5 mahasiswa, 7 jadwal kelas');
}

main()
  .catch(function onError(error) {
    console.error(error);
    process.exit(1);
  })
  .finally(function disconnect() {
    return prisma.$disconnect();
  });
