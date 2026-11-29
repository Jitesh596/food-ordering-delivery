import express from 'express';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Review from '../models/Review.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const { search = '', cuisine = '', page = 1, limit = 20 } = req.query;
  const filter = { isOpen: true };
  if (cuisine) filter.cuisine = new RegExp(String(cuisine), 'i');
  if (search) filter.$or = [
    { name: new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
    { cuisine: new RegExp(String(search), 'i') },
    { description: new RegExp(String(search), 'i') }
  ];
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const [restaurants, total] = await Promise.all([
    Restaurant.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Restaurant.countDocuments(filter)
  ]);
  res.json({ success: true, data: restaurants, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  const [menu, reviews] = await Promise.all([
    MenuItem.find({ restaurant: restaurant._id, isAvailable: true }).sort({ category: 1, name: 1 }),
    Review.find({ restaurant: restaurant._id }).populate('customer', 'name').sort({ createdAt: -1 }).limit(10)
  ]);
  res.json({ success: true, data: { restaurant, menu, reviews } });
}));

router.post('/', protect, allowRoles('admin', 'restaurant'), asyncHandler(async (req, res) => {
  const { name, cuisine, address } = req.body;
  if (!name || !cuisine || !address) return res.status(400).json({ success: false, message: 'Name, cuisine and address are required.' });
  const restaurant = await Restaurant.create({ ...req.body, owner: req.user.role === 'admin' && req.body.owner ? req.body.owner : req.user._id });
  res.status(201).json({ success: true, message: 'Restaurant created.', data: restaurant });
}));

router.put('/:id', protect, allowRoles('admin', 'restaurant'), asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  if (req.user.role !== 'admin' && restaurant.owner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can only update your own restaurant.' });
  const allowed = ['name', 'description', 'cuisine', 'imageUrl', 'address', 'deliveryMinutes', 'deliveryFee', 'isOpen'];
  allowed.forEach(key => { if (req.body[key] !== undefined) restaurant[key] = req.body[key]; });
  await restaurant.save();
  res.json({ success: true, message: 'Restaurant updated.', data: restaurant });
}));

router.delete('/:id', protect, allowRoles('admin'), asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
  if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  await MenuItem.deleteMany({ restaurant: restaurant._id });
  res.json({ success: true, message: 'Restaurant and its menu items deleted.' });
}));

export default router;
