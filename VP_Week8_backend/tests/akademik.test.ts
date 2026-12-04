import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { Prisma } from '@prisma/client';
import app from '../src/app';
import { mahasiswaService } from '../src/services/mahasiswa.service';
import { mataKuliahService } from '../src/services/matakuliah.service';

type MhsInput = { nama?: string; nim?: string };
type MkInput = { nama?: string; kode?: string; namaDosen?: string; imageUrl?: string };
type EnrollInput = { matakuliahId: number; tanggalKelas: string; jamKelas: string };

const andi = { id: 1, nama: 'Andi Pratama', nim: '0706012410001' };
const eka = { id: 5, nama: 'Eka Wijaya', nim: '0706012410005' };
const vp = { id: 1, nama: 'Visual Programming', kode: 'VP001', namaDosen: 'Budi Santoso', imageUrl: 'https://picsum.photos/seed/vp/400/300' };
const date = (value: string) => new Date(`${value}T00:00:00.000Z`);

function missing(): never {
  throw new Prisma.PrismaClientKnownRequestError('missing', { code: 'P2025', clientVersion: 'test' });
}

test('mahasiswa endpoints validate input and perform CRUD', async function mahasiswaCrud(t) {
  t.mock.method(mahasiswaService, 'list', async function list() {
    return [andi];
  });
  const create = t.mock.method(mahasiswaService, 'create', async function create(data: MhsInput) {
    return { id: 2, ...data } as typeof andi;
  });
  t.mock.method(mahasiswaService, 'update', async function update(id: number, data: MhsInput) {
    return id === 1 ? { ...andi, ...data } as typeof andi : missing();
  });
  t.mock.method(mahasiswaService, 'remove', async function remove(id: number) {
    return id === 1 ? andi : missing();
  });

  assert.deepEqual((await request(app).get('/mahasiswa')).body, [andi]);
  const created = await request(app).post('/mahasiswa').send({ nama: '  Bella  ', nim: '0706012410002' });
  assert.equal(created.status, 201);
  assert.deepEqual(create.mock.calls[0].arguments[0], { nama: 'Bella', nim: '0706012410002' });
  assert.equal((await request(app).post('/mahasiswa').send({ nama: 'Tanpa NIM' })).status, 400);
  assert.deepEqual((await request(app).put('/mahasiswa/1').send({ nama: 'Andi P.' })).body, { ...andi, nama: 'Andi P.' });
  assert.equal((await request(app).put('/mahasiswa/99').send({ nama: 'X' })).status, 404);
  assert.equal((await request(app).put('/mahasiswa/abc').send({ nama: 'X' })).status, 400);
  assert.equal((await request(app).put('/mahasiswa/1').send({})).status, 400);
  assert.equal((await request(app).delete('/mahasiswa/1')).status, 204);
  assert.equal((await request(app).delete('/mahasiswa/99')).status, 404);
});

test('mahasiswa can be added to a mata kuliah with tanggal and jam', async function enroll(t) {
  const enrollMock = t.mock.method(mahasiswaService, 'enroll', async function enroll(id: number, data: EnrollInput) {
    if (id !== 1) {
      return { ok: false as const, error: 'Mahasiswa not found' };
    }
    return { ok: true as const, kelas: { id: 10, mahasiswaId: id, matakuliahId: data.matakuliahId, tanggalKelas: date(data.tanggalKelas), jamKelas: data.jamKelas } };
  });

  const added = await request(app).post('/mahasiswa/1/matakuliah').send({ matakuliahId: 1, tanggalKelas: '2026-12-07', jamKelas: '08:00' });
  assert.equal(added.status, 201);
  assert.deepEqual(added.body, { id: 10, matakuliahId: 1, mahasiswaId: 1, tanggalKelas: '2026-12-07', jamKelas: '08:00' });
  assert.equal(enrollMock.mock.calls.length, 1);
  assert.equal((await request(app).post('/mahasiswa/2/matakuliah').send({ matakuliahId: 1, tanggalKelas: '2026-12-07', jamKelas: '08:00' })).status, 404);
  assert.equal((await request(app).post('/mahasiswa/1/matakuliah').send({ matakuliahId: 1, tanggalKelas: '07-12-2026', jamKelas: '08:00' })).status, 400);
  assert.equal((await request(app).post('/mahasiswa/1/matakuliah').send({ matakuliahId: 1, tanggalKelas: '2026-12-07', jamKelas: '25:00' })).status, 400);
});

test('mata kuliah list shows each mahasiswa once, and jadwal lists tanggal and jam', async function mataKuliah(t) {
  const kelas = [
    { id: 1, matakuliahId: 1, mahasiswaId: 1, tanggalKelas: date('2026-12-07'), jamKelas: '08:00', mahasiswa: andi },
    { id: 5, matakuliahId: 1, mahasiswaId: 5, tanggalKelas: date('2026-12-07'), jamKelas: '08:00', mahasiswa: eka },
    { id: 6, matakuliahId: 1, mahasiswaId: 5, tanggalKelas: date('2026-12-14'), jamKelas: '08:00', mahasiswa: eka },
  ];
  t.mock.method(mataKuliahService, 'listWithMahasiswa', async function list() {
    return [{ ...vp, kelas }];
  });
  t.mock.method(mataKuliahService, 'jadwal', async function jadwal(id: number) {
    return id === 1 ? { ...vp, kelas } : null;
  });
  const create = t.mock.method(mataKuliahService, 'create', async function create(data: Required<MkInput>) {
    return { id: 3, ...data };
  });
  t.mock.method(mataKuliahService, 'update', async function update(id: number, data: MkInput) {
    return id === 1 ? { ...vp, ...data } : missing();
  });
  t.mock.method(mataKuliahService, 'remove', async function remove(id: number) {
    return id === 1 ? vp : missing();
  });

  assert.deepEqual((await request(app).get('/matakuliah')).body, [{ ...vp, mahasiswa: [andi, eka] }]);
  const jadwal = await request(app).get('/matakuliah/1/jadwal');
  assert.equal(jadwal.status, 200);
  assert.deepEqual(jadwal.body.matakuliah, vp);
  assert.deepEqual(jadwal.body.jadwal.map(function pick(row: { tanggalKelas: string; jamKelas: string }) {
    return `${row.tanggalKelas} ${row.jamKelas}`;
  }), ['2026-12-07 08:00', '2026-12-07 08:00', '2026-12-14 08:00']);
  assert.equal((await request(app).get('/matakuliah/99/jadwal')).status, 404);

  const body = { nama: 'Data Science', kode: 'DS001', namaDosen: 'Rina', imageUrl: 'https://picsum.photos/seed/ds/400/300' };
  const created = await request(app).post('/matakuliah').send(body);
  assert.equal(created.status, 201);
  assert.deepEqual(create.mock.calls[0].arguments[0], body);
  assert.equal((await request(app).post('/matakuliah').send({ ...body, imageUrl: 'bukan url' })).status, 400);
  assert.equal((await request(app).put('/matakuliah/1').send({ namaDosen: 'Dosen Baru' })).body.namaDosen, 'Dosen Baru');
  assert.equal((await request(app).put('/matakuliah/99').send({ namaDosen: 'X' })).status, 404);
  assert.equal((await request(app).delete('/matakuliah/1')).status, 204);
  assert.equal((await request(app).delete('/matakuliah/99')).status, 404);
});

test('duplicate kode or nim returns 409', async function duplicates(t) {
  t.mock.method(mataKuliahService, 'create', async function create() {
    throw new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'test', meta: { target: ['kode'] } });
  });
  const res = await request(app).post('/matakuliah').send({ nama: 'VP', kode: 'VP001', namaDosen: 'Budi', imageUrl: 'https://example.com/a.png' });
  assert.equal(res.status, 409);
  assert.deepEqual(res.body, { error: 'kode is already used by another mata kuliah' });
});

test('error handling gives clear messages', async function errorHandling(t) {
  // Body bukan JSON
  const notJson = await request(app).post('/mahasiswa').set('Content-Type', 'text/plain').send('nama=Andi');
  assert.equal(notJson.status, 415);
  // JSON rusak
  const broken = await request(app).post('/mahasiswa').set('Content-Type', 'application/json').send('{"nama": "Andi",');
  assert.equal(broken.status, 400);
  assert.deepEqual(broken.body, { error: 'Invalid JSON body' });
  // NIM harus angka
  const badNim = await request(app).post('/mahasiswa').send({ nama: 'Andi', nim: 'ABC123' });
  assert.equal(badNim.status, 400);
  assert.match(badNim.body.error, /nim must contain digits only/);
  // Field yang tidak dikenal ditolak
  assert.equal((await request(app).post('/mahasiswa').send({ nama: 'Andi', nim: '1', umur: 20 })).status, 400);
  // Tanggal yang tidak ada
  const badDate = await request(app).post('/mahasiswa/1/matakuliah').send({ matakuliahId: 1, tanggalKelas: '2026-02-30', jamKelas: '08:00' });
  assert.equal(badDate.status, 400);
  assert.match(badDate.body.error, /tanggalKelas/);
  // 404 per resource
  t.mock.method(mataKuliahService, 'remove', async function remove() {
    return missing();
  });
  assert.deepEqual((await request(app).delete('/matakuliah/99')).body, { error: 'Mata kuliah not found' });
  t.mock.method(mahasiswaService, 'remove', async function remove() {
    return missing();
  });
  assert.deepEqual((await request(app).delete('/mahasiswa/99')).body, { error: 'Mahasiswa not found' });
  // Jadwal dobel
  t.mock.method(mahasiswaService, 'enroll', async function enroll() {
    throw new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'test', meta: { target: ['matakuliah_id', 'mahasiswa_id', 'tanggalKelas', 'jamKelas'] } });
  });
  const dupKelas = await request(app).post('/mahasiswa/1/matakuliah').send({ matakuliahId: 1, tanggalKelas: '2026-12-07', jamKelas: '08:00' });
  assert.equal(dupKelas.status, 409);
  assert.match(dupKelas.body.error, /already in this mata kuliah/);
  // Database mati
  t.mock.method(mahasiswaService, 'list', async function list() {
    throw new Prisma.PrismaClientInitializationError("Can't reach database server", 'test');
  });
  assert.equal((await request(app).get('/mahasiswa')).status, 503);
  // Route tidak ada
  assert.equal((await request(app).get('/dosen')).status, 404);
});
