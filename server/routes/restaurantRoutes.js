import express from 'express';
import {
  getCategories,
  getRestaurants,
  getMyRestaurants,
  getRestaurantById,
  getRestaurantMenu,
  createRestaurant,
  updateRestaurant,
  updateApprovalStatus,
  deleteRestaurant
} from '../controllers/restaurantController.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { uploadRestaurantImage } from '../middleware/upload.js';

const router = express.Router();

router.get('/categories', getCategories);
router.get('/', getRestaurants);
router.get('/mine', protect, allowRoles('admin', 'restaurant'), getMyRestaurants);
router.get('/:id', getRestaurantById);
router.get('/:id/menu', getRestaurantMenu);
router.post('/', protect, allowRoles('admin', 'restaurant'), uploadRestaurantImage, createRestaurant);
router.put('/:id', protect, allowRoles('admin', 'restaurant'), uploadRestaurantImage, updateRestaurant);
router.patch('/:id/approval', protect, allowRoles('admin'), updateApprovalStatus);
router.delete('/:id', protect, allowRoles('admin'), deleteRestaurant);

export default router;
