import { NextFunction, Request, Response } from 'express';
import { ErrorResponse } from '../models/error.response';

// POST/PUT/PATCH wajib mengirim body JSON (di Postman: Body → raw → JSON)
export function requireJson(req: Request, res: Response, next: NextFunction) {
  if (['POST', 'PUT', 'PATCH'].includes(req.method) && !req.is('application/json')) {
    res.status(415).json({ error: 'Request body must be JSON (Content-Type: application/json)' } satisfies ErrorResponse);
    return;
  }
  next();
}
