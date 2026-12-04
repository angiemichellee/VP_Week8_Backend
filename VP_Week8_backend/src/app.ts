import cors from 'cors';
import express, { Request, Response } from 'express';
import { errorHandler } from './middleware/error-handler';
import { requireJson } from './middleware/require-json';
import mahasiswaRoutes from './routes/mahasiswa.routes';
import mataKuliahRoutes from './routes/matakuliah.routes';
import { ErrorResponse } from './models/error.response';

const app = express();

app.use(cors());
app.use(requireJson);
app.use(express.json({ limit: '100kb' }));
app.get('/', function root(_req: Request, res: Response) {
  res.json({ message: 'Akademik API is running' });
});
app.use('/mahasiswa', mahasiswaRoutes);
app.use('/matakuliah', mataKuliahRoutes);
app.use(function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: 'Route not found' } satisfies ErrorResponse);
});

app.use(errorHandler);

export default app;
