import { Router } from 'express';
import * as controller from '../controllers/matakuliah.controller';

const router = Router();
router.get('/', controller.list);
router.post('/', controller.create);
router.get('/:id/jadwal', controller.jadwal);
router.put('/:id', controller.update);
router.patch('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
