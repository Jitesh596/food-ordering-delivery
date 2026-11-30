import express from 'express';
import {
  getRestaurants,
  getMyRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant
} from '../controllers/restaurantController.js';
import { uploadRestaurantImage } from '../middleware/upload.js';


const router = express.Router();

router.get('/', getRestaurants);
router.get('/mine', protect, allowRoles('admin', 'restaurant'), getMyRestaurants);
router.get('/:id', getRestaurantById);
import { uploadRestaurantImage } from '../middleware/upload.js';
router.post('/', protect, allowRoles('admin', 'restaurant'), uploadRestaurantImage, createRestaurant);
router.put('/:id', protect, allowRoles('admin', 'restaurant'), uploadRestaurantImage, updateRestaurant);
router.delete('/:id', protect, allowRoles('admin'), deleteRestaurant);

export default router;
