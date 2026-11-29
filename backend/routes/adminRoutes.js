import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();
router.use(protect, allowRoles('admin'));

router.get('/dashboard', asyncHandler(async (req, res) => {
  const [users, restaurants, menuItems, orderCount, revenueRows, statusRows, recentOrders] = await Promise.all([
    User.countDocuments(), Restaurant.countDocuments(), MenuItem.countDocuments(), Order.countDocuments(),
    Order.aggregate([{ $match: { status: 'delivered' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Order.find().sort({ createdAt: -1 }).limit(8).populate('customer', 'name').populate('restaurant', 'name')
  ]);
  res.json({ success: true, data: { users, restaurants, menuItems, orders: orderCount, revenue: revenueRows[0]?.total || 0, orderStatuses: statusRows, recentOrders } });
}));

router.get('/users', asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  const users = await User.find(filter).sort({ createdAt: -1 }).select('name email phone role createdAt').limit(200);
  res.json({ success: true, data: users });
}));

router.post('/users', asyncHandler(async (req, res) => {
  const { name, email, password, phone = '', role } = req.body;
  if (!name || !email || !password || !['restaurant', 'delivery', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Name, email, password and a staff role (restaurant, delivery or admin) are required.' });
  }
  if (String(password).length < 8) return res.status(400).json({ success: false, message: 'Password must contain at least 8 characters.' });
  const user = await User.create({ name, email: String(email).trim().toLowerCase(), password, phone, role });
  res.status(201).json({ success: true, message: 'Staff account created.', data: user });
}));

router.patch('/users/:id/role', asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['customer', 'restaurant', 'delivery', 'admin'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid role.' });
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  res.json({ success: true, message: 'User role updated.', data: user });
}));

router.get('/delivery-partners', asyncHandler(async (req, res) => {
  const partners = await User.find({ role: 'delivery' }).select('name email phone').sort({ name: 1 });
  res.json({ success: true, data: partners });
}));

router.get('/analytics/daily-orders', asyncHandler(async (req, res) => {
  const rows = await Order.aggregate([
    { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, orders: { $sum: 1 }, sales: { $sum: '$total' } } },
    { $sort: { _id: 1 } }
  ]);
  res.json({ success: true, data: rows });
}));

export default router;
