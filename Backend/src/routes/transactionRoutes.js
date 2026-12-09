import { Router } from 'express';
import { list, summary, create, update, remove } from '../controllers/transactionController.js';

const router = Router();

router.get('/', list);
router.get('/summary', summary); // precisa vir antes de "/:id"
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;
