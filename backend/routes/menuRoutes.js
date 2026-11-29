import express from 'express';
import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

async function canManageRestaurant(req, restaurantId) {
  if (req.user.role === 'admin') return true;
  const restaurant = await Restaurant.findById(restaurantId).select('owner');
  return Boolean(restaurant && restaurant.owner.toString() === req.user._id.toString());
}

router.get('/', asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.restaurantId) filter.restaurant = req.query.restaurantId;
  if (req.query.category) filter.category = new RegExp(String(req.query.category), 'i');
  if (req.query.available !== 'false') filter.isAvailable = true;
  const items = await MenuItem.find(filter).populate('restaurant', 'name cuisine deliveryFee').sort({ category: 1, name: 1 });
  res.json({ success: true, data: items });
}));

router.post('/', protect, allowRoles('admin', 'restaurant'), asyncHandler(async (req, res) => {
  const { restaurant, name, price } = req.body;
  if (!restaurant || !name || price === undefined) return res.status(400).json({ success: false, message: 'Restaurant, name and price are required.' });
  if (!(await canManageRestaurant(req, restaurant))) return res.status(403).json({ success: false, message: 'You cannot manage this restaurant.' });
  const item = await MenuItem.create(req.body);
  res.status(201).json({ success: true, message: 'Menu item created.', data: item });
}));

router.put('/:id', protect, allowRoles('admin', 'restaurant'), asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Menu item not found.' });
  if (!(await canManageRestaurant(req, item.restaurant))) return res.status(403).json({ success: false, message: 'You cannot manage this menu item.' });
  ['name', 'description', 'category', 'price', 'imageUrl', 'isAvailable', 'isVegetarian'].forEach(key => { if (req.body[key] !== undefined) item[key] = req.body[key]; });
  await item.save();
  res.json({ success: true, message: 'Menu item updated.', data: item });
}));

router.delete('/:id', protect, allowRoles('admin', 'restaurant'), asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Menu item not found.' });
  if (!(await canManageRestaurant(req, item.restaurant))) return res.status(403).json({ success: false, message: 'You cannot manage this menu item.' });
  await item.deleteOne();
  res.json({ success: true, message: 'Menu item deleted.' });
}));

export default router;
