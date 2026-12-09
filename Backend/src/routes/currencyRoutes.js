import { Router } from 'express';
import { quotes, convert } from '../controllers/currencyController.js';

const router = Router();

router.get('/quotes', quotes);
router.get('/convert', convert);

export default router;
