import { NextFunction, Request, Response } from 'express';
import { mahasiswaService as service } from '../services/mahasiswa.service';
import { enroll, mahasiswa, updateMahasiswa } from '../validations/mahasiswa.validation';
import { ErrorResponse } from '../models/error.response';
import { toMahasiswaResponse } from '../models/mahasiswa.response';
import { toKelasResponse } from '../models/kelas.response';
import { badRequest, idFrom } from './helpers';

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json((await service.list()).map(toMahasiswaResponse));
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  const input = mahasiswa.safeParse(req.body);
  if (!input.success) {
    return badRequest(res, input.error);
  }
  try {
    return res.status(201).json(toMahasiswaResponse(await service.create(input.data)));
  } catch (error) {
    return next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  const id = idFrom(req);
  if (id === null) {
    return badRequest(res, 'id must be a positive integer');
  }
  const input = updateMahasiswa.safeParse(req.body);
  if (!input.success) {
    return badRequest(res, input.error);
  }
  try {
    return res.json(toMahasiswaResponse(await service.update(id, input.data)));
  } catch (error) {
    return next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  const id = idFrom(req);
  if (id === null) {
    return badRequest(res, 'id must be a positive integer');
  }
  try {
    await service.remove(id);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

export async function addToMataKuliah(req: Request, res: Response, next: NextFunction) {
  const id = idFrom(req);
  if (id === null) {
    return badRequest(res, 'id must be a positive integer');
  }
  const input = enroll.safeParse(req.body);
  if (!input.success) {
    return badRequest(res, input.error);
  }
  try {
    const result = await service.enroll(id, input.data);
    if (!result.ok) {
      return res.status(404).json({ error: result.error } satisfies ErrorResponse);
    }
    return res.status(201).json(toKelasResponse(result.kelas));
  } catch (error) {
    return next(error);
  }
}
