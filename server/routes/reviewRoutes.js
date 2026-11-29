import express from 'express';
import { createReview, getRestaurantReviews } from '../controllers/reviewController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, allowRoles('customer'), createReview);
router.get('/restaurant/:restaurantId', getRestaurantReviews);

export default router;
