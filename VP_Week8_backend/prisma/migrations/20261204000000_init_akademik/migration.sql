-- CreateTable
CREATE TABLE "matakuliah" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "nama_dosen" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,

    CONSTRAINT "matakuliah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mahasiswa" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "nim" TEXT NOT NULL,

    CONSTRAINT "mahasiswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" SERIAL NOT NULL,
    "matakuliah_id" INTEGER NOT NULL,
    "mahasiswa_id" INTEGER NOT NULL,
    "tanggalKelas" DATE NOT NULL,
    "jamKelas" VARCHAR(5) NOT NULL,

    CONSTRAINT "kelas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "matakuliah_kode_key" ON "matakuliah"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "mahasiswa_nim_key" ON "mahasiswa"("nim");

-- CreateIndex
CREATE INDEX "kelas_mahasiswa_id_idx" ON "kelas"("mahasiswa_id");

-- CreateIndex
CREATE UNIQUE INDEX "kelas_matakuliah_id_mahasiswa_id_tanggalKelas_jamKelas_key" ON "kelas"("matakuliah_id", "mahasiswa_id", "tanggalKelas", "jamKelas");

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_matakuliah_id_fkey" FOREIGN KEY ("matakuliah_id") REFERENCES "matakuliah"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_mahasiswa_id_fkey" FOREIGN KEY ("mahasiswa_id") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
