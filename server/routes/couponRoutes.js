import express from 'express';
import {
  getActiveCoupons,
  getAllCouponsAdmin,
  validateCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon
} from '../controllers/couponController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getActiveCoupons);
router.post('/validate', protect, validateCoupon);
router.get('/all', protect, allowRoles('admin'), getAllCouponsAdmin);
router.post('/', protect, allowRoles('admin'), createCoupon);
router.put('/:id', protect, allowRoles('admin'), updateCoupon);
router.delete('/:id', protect, allowRoles('admin'), deleteCoupon);

export default router;
