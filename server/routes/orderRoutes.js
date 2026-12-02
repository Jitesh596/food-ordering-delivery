import express from 'express';
import {
  createOrder,
  getMyOrders,
  getRestaurantOrders,
  getRestaurantAnalytics,
  getDeliveryOrders,
  getDeliveryEarnings,
  acceptDeliveryAssignment,
  getOrderById,
  assignDeliveryPartner,
  updateOrderStatus,
  cancelMyOrder
} from '../controllers/orderController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, allowRoles('customer'), createOrder);
router.get('/my', protect, allowRoles('customer'), getMyOrders);
router.get('/restaurant', protect, allowRoles('restaurant', 'admin'), getRestaurantOrders);
router.get('/restaurant/analytics', protect, allowRoles('restaurant', 'admin'), getRestaurantAnalytics);
router.get('/delivery', protect, allowRoles('delivery', 'admin'), getDeliveryOrders);
router.get('/delivery/earnings', protect, allowRoles('delivery', 'admin'), getDeliveryEarnings);
router.get('/:id', protect, getOrderById);
router.patch('/:id/cancel', protect, allowRoles('customer'), cancelMyOrder);
router.patch('/:id/assign', protect, allowRoles('admin'), assignDeliveryPartner);
router.patch('/:id/accept-delivery', protect, allowRoles('delivery'), acceptDeliveryAssignment);
router.patch('/:id/status', protect, allowRoles('admin', 'restaurant', 'delivery'), updateOrderStatus);

export default router;
