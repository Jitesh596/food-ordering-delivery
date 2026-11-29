import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import User from '../models/User.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();
const populateOrder = query => query
  .populate('customer', 'name email phone')
  .populate('restaurant', 'name address deliveryFee')
  .populate('assignedDeliveryPartner', 'name phone');

router.post('/', protect, allowRoles('customer'), asyncHandler(async (req, res) => {
  const { restaurantId, items, deliveryAddress, phone, paymentMethod = 'cash' } = req.body;
  if (!restaurantId || !Array.isArray(items) || !items.length || !deliveryAddress || !phone) {
    return res.status(400).json({ success: false, message: 'Restaurant, items, delivery address and phone are required.' });
  }
  if (!mongoose.isValidObjectId(restaurantId)) return res.status(400).json({ success: false, message: 'Invalid restaurant ID.' });
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || !restaurant.isOpen) return res.status(400).json({ success: false, message: 'This restaurant is unavailable.' });
  const normalizedItems = [];
  let subtotal = 0;
  for (const requested of items) {
    if (!mongoose.isValidObjectId(requested.menuItemId) || !Number.isInteger(Number(requested.quantity)) || Number(requested.quantity) < 1 || Number(requested.quantity) > 30) {
      return res.status(400).json({ success: false, message: 'Each item needs a valid menuItemId and quantity between 1 and 30.' });
    }
    const menuItem = await MenuItem.findOne({ _id: requested.menuItemId, restaurant: restaurantId, isAvailable: true });
    if (!menuItem) return res.status(400).json({ success: false, message: 'One or more menu items are no longer available.' });
    const quantity = Number(requested.quantity);
    subtotal += menuItem.price * quantity;
    normalizedItems.push({ menuItem: menuItem._id, name: menuItem.name, quantity, unitPrice: menuItem.price });
  }
  const deliveryFee = restaurant.deliveryFee;
  const order = await Order.create({
    orderNumber: `QB-${Date.now().toString().slice(-8)}-${Math.floor(100 + Math.random() * 900)}`,
    customer: req.user._id, restaurant: restaurant._id, items: normalizedItems,
    deliveryAddress, phone, subtotal, deliveryFee, total: subtotal + deliveryFee,
    paymentMethod, paymentStatus: paymentMethod === 'mock_online' ? 'paid' : 'pending',
    statusHistory: [{ status: 'placed', note: 'Order placed by customer.' }]
  });
  res.status(201).json({ success: true, message: 'Order placed successfully.', data: await populateOrder(Order.findById(order._id)) });
}));

router.get('/my', protect, allowRoles('customer'), asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ customer: req.user._id }).sort({ createdAt: -1 }));
  res.json({ success: true, data: orders });
}));

router.get('/restaurant', protect, allowRoles('restaurant', 'admin'), asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === 'restaurant') {
    const restaurants = await Restaurant.find({ owner: req.user._id }).select('_id');
    filter.restaurant = { $in: restaurants.map(item => item._id) };
  }
  const orders = await populateOrder(Order.find(filter).sort({ createdAt: -1 }).limit(100));
  res.json({ success: true, data: orders });
}));

router.get('/delivery', protect, allowRoles('delivery', 'admin'), asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? { status: { $in: ['ready_for_pickup', 'picked_up'] } } : { assignedDeliveryPartner: req.user._id, status: { $in: ['ready_for_pickup', 'picked_up'] } };
  const orders = await populateOrder(Order.find(filter).sort({ createdAt: -1 }));
  res.json({ success: true, data: orders });
}));

router.get('/:id', protect, asyncHandler(async (req, res) => {
  const order = await populateOrder(Order.findById(req.params.id));
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  const isCustomer = order.customer._id.toString() === req.user._id.toString();
  const isRestaurantOwner = req.user.role === 'restaurant' && order.restaurant && (await Restaurant.exists({ _id: order.restaurant._id, owner: req.user._id }));
  const isDeliveryPartner = order.assignedDeliveryPartner && order.assignedDeliveryPartner._id.toString() === req.user._id.toString();
  if (!(req.user.role === 'admin' || isCustomer || isRestaurantOwner || isDeliveryPartner)) return res.status(403).json({ success: false, message: 'You cannot view this order.' });
  res.json({ success: true, data: order });
}));

router.patch('/:id/assign', protect, allowRoles('admin'), asyncHandler(async (req, res) => {
  const { deliveryPartnerId } = req.body;
  const partner = await User.findOne({ _id: deliveryPartnerId, role: 'delivery' });
  if (!partner) return res.status(400).json({ success: false, message: 'Select a valid delivery partner.' });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  order.assignedDeliveryPartner = partner._id;
  await order.save();
  res.json({ success: true, message: 'Delivery partner assigned.', data: await populateOrder(Order.findById(order._id)) });
}));

router.patch('/:id/status', protect, allowRoles('admin', 'restaurant', 'delivery'), asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  const allowedStatuses = ['confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'delivered', 'cancelled'];
  if (!allowedStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid order status.' });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  if (req.user.role === 'restaurant') {
    const owns = await Restaurant.exists({ _id: order.restaurant, owner: req.user._id });
    if (!owns || !['confirmed', 'preparing', 'ready_for_pickup', 'cancelled'].includes(status)) return res.status(403).json({ success: false, message: 'Restaurant staff cannot perform this update.' });
  }
  if (req.user.role === 'delivery' && (!order.assignedDeliveryPartner || order.assignedDeliveryPartner.toString() !== req.user._id.toString() || !['picked_up', 'delivered'].includes(status))) {
    return res.status(403).json({ success: false, message: 'You can update only your assigned deliveries.' });
  }
  if (['delivered', 'cancelled'].includes(order.status)) return res.status(400).json({ success: false, message: 'This order is already closed.' });
  order.status = status;
  order.statusHistory.push({ status, note: note || `Status updated to ${status.replaceAll('_', ' ')}.`, changedAt: new Date() });
  await order.save();
  res.json({ success: true, message: 'Order status updated.', data: await populateOrder(Order.findById(order._id)) });
}));

export default router;
