import express from 'express';
import {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
} from '../controllers/menuController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getMenuItems);
router.post('/', protect, allowRoles('admin', 'restaurant'), createMenuItem);
router.put('/:id', protect, allowRoles('admin', 'restaurant'), updateMenuItem);
router.delete('/:id', protect, allowRoles('admin', 'restaurant'), deleteMenuItem);

export default router;
