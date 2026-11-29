import express from 'express';
import {
  getDashboardStats,
  getUsers,
  createStaffUser,
  updateUserRole,
  getDeliveryPartners,
  getDailyOrderAnalytics
} from '../controllers/adminController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, allowRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.post('/users', createStaffUser);
router.patch('/users/:id/role', updateUserRole);
router.get('/delivery-partners', getDeliveryPartners);
router.get('/analytics/daily-orders', getDailyOrderAnalytics);

export default router;
