import { Prisma } from '@prisma/client';
import { ErrorRequestHandler, Request } from 'express';
import { ErrorResponse } from '../models/error.response';

// Nama resource diambil dari URL (/mahasiswa/... atau /matakuliah/...)
function resourceName(req: Request): string {
  return req.originalUrl.startsWith('/matakuliah') ? 'Mata kuliah' : 'Mahasiswa';
}

// Ubah pelanggaran unique constraint jadi pesan yang jelas
function duplicateMessage(target: unknown): string {
  const fields = Array.isArray(target) ? target.join(',') : String(target ?? '');
  if (fields.includes('jamKelas') || fields.includes('tanggalKelas')) {
    return 'Mahasiswa is already in this mata kuliah at the same tanggalKelas and jamKelas';
  }
  if (fields.includes('nim')) {
    return 'nim is already registered';
  }
  if (fields.includes('kode')) {
    return 'kode is already used by another mata kuliah';
  }
  return 'Duplicate data';
}

export const errorHandler: ErrorRequestHandler = function errorHandler(error, req, res, _next) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') {
      res.status(404).json({ error: `${resourceName(req)} not found` } satisfies ErrorResponse);
      return;
    }
    if (error.code === 'P2002') {
      res.status(409).json({ error: duplicateMessage(error.meta?.target) } satisfies ErrorResponse);
      return;
    }
    if (error.code === 'P2003') {
      res.status(400).json({ error: 'Related data does not exist' } satisfies ErrorResponse);
      return;
    }
  }
  // Database mati / DATABASE_URL salah
  if (error instanceof Prisma.PrismaClientInitializationError) {
    console.error(error.message);
    res.status(503).json({ error: 'Database is not available, check that PostgreSQL is running and DATABASE_URL is correct' } satisfies ErrorResponse);
    return;
  }
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({ error: 'Invalid JSON body' } satisfies ErrorResponse);
    return;
  }
  if (error?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request body is too large' } satisfies ErrorResponse);
    return;
  }
  console.error(error);
  res.status(500).json({ error: 'Internal server error' } satisfies ErrorResponse);
};
