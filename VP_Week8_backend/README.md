# Akademik API — Week 8

API Express.js + TypeScript + Prisma + PostgreSQL untuk mengelola **MataKuliah** dan **Mahasiswa** dengan relasi many-to-many lewat pivot tabel **Kelas** (berisi `tanggalKelas` dan `jamKelas`).

Struktur mengikuti project referensi: `routes → controllers → services`, validasi dengan zod di `src/validations`, bentuk response di `src/models`.

## Database `akademik`

| Tabel | Kolom |
|---|---|
| `matakuliah` | `id`, `nama`, `kode` (unik), `nama_dosen`, `image_url` |
| `mahasiswa` | `id`, `nama`, `nim` (unik) |
| `kelas` (pivot) | `id`, `matakuliah_id` (FK → matakuliah), `mahasiswa_id` (FK → mahasiswa), `tanggalKelas` (DATE), `jamKelas` (`HH:mm`) |

Kedua foreign key memakai `ON DELETE CASCADE`, jadi menghapus mahasiswa / mata kuliah ikut menghapus baris kelasnya.

## Setup

```sh
pnpm install
cp .env.example .env          # sesuaikan user & password PostgreSQL
createdb akademik
pnpm prisma:migrate           # membuat tabel dari prisma/migrations
pnpm seed                     # isi dummy data
pnpm dev                      # http://localhost:3000
```

Jalankan tes: `pnpm test`.

## Dummy data (`prisma/seed.ts`)

- Visual Programming (`VP001`): Andi, Bella, + Eka
- Web Development (`WD001`): Citra, Dimas, + Eka
- Eka ikut kedua mata kuliah (di VP punya 2 jadwal, tetapi di daftar mata kuliah tetap muncul sekali).

`pnpm seed` mengosongkan tabel dulu, jadi aman dijalankan ulang.

## Endpoint

### Mahasiswa
| Method | URL | Body |
|---|---|---|
| POST | `/mahasiswa` | `{ "nama": "...", "nim": "..." }` |
| GET | `/mahasiswa` | – |
| PUT / PATCH | `/mahasiswa/:id` | field yang mau diubah |
| DELETE | `/mahasiswa/:id` | – |
| POST | `/mahasiswa/:id/matakuliah` | `{ "matakuliahId": 1, "tanggalKelas": "2026-12-21", "jamKelas": "13:00" }` |

### MataKuliah
| Method | URL | Body |
|---|---|---|
| POST | `/matakuliah` | `{ "nama": "...", "kode": "...", "namaDosen": "...", "imageUrl": "https://..." }` |
| GET | `/matakuliah` | – (setiap mata kuliah + daftar mahasiswa, tiap mahasiswa sekali) |
| GET | `/matakuliah/:id/jadwal` | – (semua jadwal kelas: tanggal & jam) |
| PUT / PATCH | `/matakuliah/:id` | field yang mau diubah |
| DELETE | `/matakuliah/:id` | – |

## Error handling

Semua error dikirim dalam bentuk `{ "error": "pesan" }`.

| Status | Kapan |
|---|---|
| `400` | Input tidak valid: field wajib kosong, `nim` bukan angka, `imageUrl` bukan URL, `tanggalKelas` bukan `YYYY-MM-DD` / tanggal tidak ada (mis. `2026-02-30`), `jamKelas` bukan `HH:mm`, ada field tak dikenal, id di URL bukan angka, JSON rusak |
| `404` | `Mahasiswa not found` / `Mata kuliah not found`, atau route tidak ada |
| `409` | `nim` sudah terdaftar, `kode` sudah dipakai, atau mahasiswa sudah ada di mata kuliah itu pada tanggal & jam yang sama |
| `413` | Body terlalu besar (> 100 KB) |
| `415` | POST/PUT/PATCH tanpa body JSON (di Postman pilih Body → raw → JSON) |
| `503` | Database tidak bisa diakses (PostgreSQL mati atau `DATABASE_URL` salah) |
| `500` | Error lain yang tidak terduga |

Sukses: `200` ambil/update, `201` create, `204` delete.

## Postman

Import `postman/Akademik API.postman_collection.json`. Variabel `baseUrl` default `http://localhost:3000`.
