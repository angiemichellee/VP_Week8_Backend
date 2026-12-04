import { NextFunction, Request, Response } from 'express';
import { mataKuliahService as service } from '../services/matakuliah.service';
import { mataKuliah, updateMataKuliah } from '../validations/matakuliah.validation';
import { ErrorResponse } from '../models/error.response';
import { toMataKuliahResponse, toMataKuliahWithMahasiswaResponse } from '../models/matakuliah.response';
import { toJadwalResponse } from '../models/kelas.response';
import { badRequest, idFrom } from './helpers';

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json((await service.listWithMahasiswa()).map(toMataKuliahWithMahasiswaResponse));
  } catch (error) {
    next(error);
  }
}

export async function jadwal(req: Request, res: Response, next: NextFunction) {
  const id = idFrom(req);
  if (id === null) {
    return badRequest(res, 'id must be a positive integer');
  }
  try {
    const found = await service.jadwal(id);
    if (!found) {
      return res.status(404).json({ error: 'Mata kuliah not found' } satisfies ErrorResponse);
    }
    return res.json({
      matakuliah: toMataKuliahResponse(found),
      jadwal: found.kelas.map(toJadwalResponse),
    });
  } catch (error) {
    return next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  const input = mataKuliah.safeParse(req.body);
  if (!input.success) {
    return badRequest(res, input.error);
  }
  try {
    return res.status(201).json(toMataKuliahResponse(await service.create(input.data)));
  } catch (error) {
    return next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  const id = idFrom(req);
  if (id === null) {
    return badRequest(res, 'id must be a positive integer');
  }
  const input = updateMataKuliah.safeParse(req.body);
  if (!input.success) {
    return badRequest(res, input.error);
  }
  try {
    return res.json(toMataKuliahResponse(await service.update(id, input.data)));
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
