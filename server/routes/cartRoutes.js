import express from 'express';
import { getCart, syncCart, clearServerCart } from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', getCart);
router.put('/', syncCart);
router.delete('/', clearServerCart);

export default router;
