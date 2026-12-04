import { Request, Response } from 'express';
import { z } from 'zod';
import { ErrorResponse } from '../models/error.response';
import { idParam } from '../validations/common.validation';

export function idFrom(req: Request): number | null {
  const id = idParam.safeParse(req.params.id);
  return id.success ? id.data : null;
}

export function badRequest(res: Response, error: z.ZodError | string) {
  const message = typeof error === 'string' ? error : z.prettifyError(error);
  return res.status(400).json({ error: message } satisfies ErrorResponse);
}
