import express from 'express';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.post('/', protect, allowRoles('customer'), asyncHandler(async (req, res) => {
  const { orderId, rating, comment = '' } = req.body;
  if (!orderId || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
    return res.status(400).json({ success: false, message: 'Order ID and a rating from 1 to 5 are required.' });
  }
  const order = await Order.findOne({ _id: orderId, customer: req.user._id, status: 'delivered' });
  if (!order) return res.status(400).json({ success: false, message: 'Only your delivered orders can be reviewed.' });
  const review = await Review.create({ restaurant: order.restaurant, customer: req.user._id, order: order._id, rating: Number(rating), comment });
  res.status(201).json({ success: true, message: 'Thank you for your review.', data: review });
}));

router.get('/restaurant/:restaurantId', asyncHandler(async (req, res) => {
  const reviews = await Review.find({ restaurant: req.params.restaurantId }).populate('customer', 'name').sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, data: reviews });
}));

export default router;
