import express from 'express';
import {
  getDashboardStats,
  getUsers,
  createStaffUser,
  updateUserRole,
  toggleUserStatus,
  getDeliveryPartners,
  getDailyOrderAnalytics,
  getAllReviewsAdmin,
  deleteReviewAdmin,
  createCategoryAdmin,
  deleteCategoryAdmin
} from '../controllers/adminController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, allowRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.post('/users', createStaffUser);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/delivery-partners', getDeliveryPartners);
router.get('/analytics/daily-orders', getDailyOrderAnalytics);
router.get('/reviews', getAllReviewsAdmin);
router.delete('/reviews/:id', deleteReviewAdmin);
router.post('/categories', createCategoryAdmin);
router.delete('/categories/:id', deleteCategoryAdmin);

export default router;
