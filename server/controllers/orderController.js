import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import Coupon from '../models/Coupon.js';
import Notification from '../models/Notification.js';
import { computeCouponDiscount } from './couponController.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import eventBus from '../utils/eventBus.js';

const populateOrder = query =>
  query
    .populate('customer', 'name email phone')
    .populate('restaurant', 'name address deliveryFee')
    .populate('assignedDeliveryPartner', 'name phone');

export const createOrder = asyncHandler(async (req, res) => {
  const {
    restaurantId,
    items,
    deliveryAddress,
    phone,
    paymentMethod = 'cash',
    couponCode = '',
    cookingInstructions = '',
    deliveryInstructions = ''
  } = req.body;
  if (!restaurantId || !Array.isArray(items) || !items.length || !deliveryAddress || !phone) {
    return res.status(400).json({
      success: false,
      message: 'Restaurant, items, delivery address and phone are required.'
    });
  }
  if (!mongoose.isValidObjectId(restaurantId)) {
    return res.status(400).json({ success: false, message: 'Invalid restaurant ID.' });
  }
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || !restaurant.isOpen) {
    return res.status(400).json({ success: false, message: 'This restaurant is unavailable.' });
  }

  const normalizedItems = [];
  let subtotal = 0;
  for (const requested of items) {
    const qty = Number(requested.quantity);
    if (!mongoose.isValidObjectId(requested.menuItemId) || !Number.isInteger(qty) || qty < 1 || qty > 30) {
      return res.status(400).json({
        success: false,
        message: 'Each item needs a valid menuItemId and quantity between 1 and 30.'
      });
    }
    const menuItem = await MenuItem.findOne({
      _id: requested.menuItemId,
      restaurant: restaurantId,
      isAvailable: true
    });
    if (!menuItem) {
      return res.status(400).json({
        success: false,
        message: 'One or more menu items are no longer available.'
      });
    }
    const unitPrice = Number(requested.unitPrice) >= menuItem.price ? Number(requested.unitPrice) : menuItem.price;
    subtotal += unitPrice * qty;
    normalizedItems.push({
      menuItem: menuItem._id,
      name: menuItem.name,
      quantity: qty,
      unitPrice,
      customizationSummary: String(requested.customizationSummary || '').slice(0, 120)
    });
  }

  const deliveryFee = restaurant.deliveryFee;
  let discount = 0;
  let appliedCouponCode = '';
  if (couponCode && String(couponCode).trim()) {
    const coupon = await Coupon.findOne({ code: String(couponCode).trim().toUpperCase() });
    const check = computeCouponDiscount(coupon, subtotal, deliveryFee);
    if (!check.valid) {
      return res.status(400).json({ success: false, message: check.message });
    }
    discount = check.discount;
    appliedCouponCode = coupon.code;
    coupon.usedCount += 1;
    await coupon.save();
  }

  const tax = Math.round(subtotal * 0.05);
  const total = Math.max(0, subtotal + deliveryFee + tax - discount);
  const order = await Order.create({
    orderNumber: `FD-${Date.now().toString().slice(-8)}-${Math.floor(100 + Math.random() * 900)}`,
    customer: req.user._id,
    restaurant: restaurant._id,
    items: normalizedItems,
    deliveryAddress,
    phone,
    cookingInstructions: String(cookingInstructions || '').slice(0, 300),
    deliveryInstructions: String(deliveryInstructions || '').slice(0, 300),
    subtotal,
    discount,
    couponCode: appliedCouponCode,
    deliveryFee,
    tax,
    total,
    estimatedMinutes: restaurant.deliveryMinutes || 35,
    paymentMethod,
    paymentStatus: ['mock_online', 'upi', 'card'].includes(paymentMethod) ? 'paid' : 'pending',
    statusHistory: [{ status: 'placed', note: 'Order placed by customer.' }]
  });

  await Notification.create([
    {
      user: req.user._id,
      title: 'Order placed',
      message: `Your order ${order.orderNumber} at ${restaurant.name} has been placed.`,
      type: 'order',
      orderId: order._id
    },
    {
      user: restaurant.owner,
      title: 'New incoming order',
      message: `New order ${order.orderNumber} (${normalizedItems.length} items) received.`,
      type: 'order',
      orderId: order._id
    }
  ]).catch(() => {});

  // Emit real-time event for new order
  eventBus.emit('order:created', {
    orderId: order._id,
    orderNumber: order.orderNumber,
    restaurantId: restaurant._id.toString(),
    customerId: req.user._id.toString(),
    total: order.total,
    status: order.status
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    data: await populateOrder(Order.findById(order._id))
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ customer: req.user._id }).sort({ createdAt: -1 }));
  const orderIds = orders.map(o => o._id);
  const reviews = await Review.find({ order: { $in: orderIds } }).select('order rating comment');
  const reviewMap = new Map(reviews.map(r => [r.order.toString(), r]));
  const enriched = orders.map(order => {
    const obj = order.toObject();
    const review = reviewMap.get(obj._id.toString()) || null;
    return { ...obj, review, hasReviewed: Boolean(review) };
  });
  res.json({ success: true, data: enriched });
});

export const getRestaurantOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'restaurant') {
    const restaurants = await Restaurant.find({ owner: req.user._id }).select('_id');
    filter.restaurant = { $in: restaurants.map(item => item._id) };
  }
  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }
  const orders = await populateOrder(Order.find(filter).sort({ createdAt: -1 }).limit(100));
  res.json({ success: true, data: orders });
});

export const getDeliveryOrders = asyncHandler(async (req, res) => {
  const scope = req.query.scope || 'active';
  const statuses =
    scope === 'history'
      ? ['delivered']
      : scope === 'all'
        ? ['ready_for_pickup', 'picked_up', 'delivered']
        : ['ready_for_pickup', 'picked_up'];

  const filter =
    req.user.role === 'admin'
      ? { status: { $in: statuses } }
      : { assignedDeliveryPartner: req.user._id, status: { $in: statuses } };

  const orders = await populateOrder(Order.find(filter).sort({ createdAt: -1 }));
  res.json({ success: true, data: orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await populateOrder(Order.findById(req.params.id));
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  const isCustomer = order.customer._id.toString() === req.user._id.toString();
  const isRestaurantOwner =
    req.user.role === 'restaurant' &&
    order.restaurant &&
    (await Restaurant.exists({ _id: order.restaurant._id, owner: req.user._id }));
  const isDeliveryPartner =
    order.assignedDeliveryPartner &&
    order.assignedDeliveryPartner._id.toString() === req.user._id.toString();

  if (!(req.user.role === 'admin' || isCustomer || isRestaurantOwner || isDeliveryPartner)) {
    return res.status(403).json({ success: false, message: 'You cannot view this order.' });
  }
  res.json({ success: true, data: order });
});

export const assignDeliveryPartner = asyncHandler(async (req, res) => {
  const { deliveryPartnerId } = req.body;
  const partner = await User.findOne({ _id: deliveryPartnerId, role: 'delivery' });
  if (!partner) {
    return res.status(400).json({ success: false, message: 'Select a valid delivery partner.' });
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  order.assignedDeliveryPartner = partner._id;
  order.statusHistory.push({
    status: order.status,
    note: `Assigned to delivery partner ${partner.name}.`,
    changedAt: new Date()
  });
  await order.save();

  // Emit real-time event for delivery assignment
  eventBus.emit('order:assigned', {
    orderId: order._id,
    orderNumber: order.orderNumber,
    restaurantId: order.restaurant.toString(),
    customerId: order.customer.toString(),
    deliveryPartnerId: partner._id.toString(),
    deliveryPartnerName: partner.name
  });

  res.json({
    success: true,
    message: 'Delivery partner assigned.',
    data: await populateOrder(Order.findById(order._id))
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  const allowedStatuses = ['confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'delivered', 'cancelled'];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status.' });
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  if (req.user.role === 'restaurant') {
    const owns = await Restaurant.exists({ _id: order.restaurant, owner: req.user._id });
    if (!owns || !['confirmed', 'preparing', 'ready_for_pickup', 'cancelled'].includes(status)) {
      return res.status(403).json({ success: false, message: 'Restaurant staff cannot perform this update.' });
    }
  }
  if (
    req.user.role === 'delivery' &&
    (!order.assignedDeliveryPartner ||
      order.assignedDeliveryPartner.toString() !== req.user._id.toString() ||
      !['picked_up', 'delivered'].includes(status))
  ) {
    return res.status(403).json({ success: false, message: 'You can update only your assigned deliveries.' });
  }
  if (['delivered', 'cancelled'].includes(order.status)) {
    return res.status(400).json({ success: false, message: 'This order is already closed.' });
  }
  order.status = status;
  if (status === 'delivered' && order.paymentMethod === 'cash') {
    order.paymentStatus = 'paid';
  }
  order.statusHistory.push({
    status,
    note: note || `Status updated to ${status.replaceAll('_', ' ')}.`,
    changedAt: new Date()
  });
  await order.save();

  // Emit real-time event for status change
  eventBus.emit('order:statusChanged', {
    orderId: order._id,
    orderNumber: order.orderNumber,
    restaurantId: order.restaurant.toString(),
    customerId: order.customer.toString(),
    deliveryPartnerId: order.assignedDeliveryPartner?.toString() || null,
    status,
    previousStatus: order.statusHistory.length > 1
      ? order.statusHistory[order.statusHistory.length - 2]?.status
      : 'placed'
  });

  res.json({
    success: true,
    message: 'Order status updated.',
    data: await populateOrder(Order.findById(order._id))
  });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  if (order.status !== 'placed') {
    return res.status(400).json({
      success: false,
      message: 'Only newly placed orders (before kitchen confirmation) can be cancelled.'
    });
  }
  order.status = 'cancelled';
  order.statusHistory.push({
    status: 'cancelled',
    note: req.body?.reason || 'Cancelled by customer before confirmation.',
    changedAt: new Date()
  });
  await order.save();
  res.json({
    success: true,
    message: 'Order cancelled.',
    data: await populateOrder(Order.findById(order._id))
  });
});

export const getRestaurantAnalytics = asyncHandler(async (req, res) => {
  const restFilter = req.user.role === 'admin' ? {} : { owner: req.user._id };
  const myRests = await Restaurant.find(restFilter).select('_id');
  const restIds = myRests.map(r => r._id);

  const [summaryAgg, topDishesAgg, dailySalesAgg, ratingAgg] = await Promise.all([
    Order.aggregate([
      { $match: { restaurant: { $in: restIds } } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          pendingOrders: {
            $sum: {
              $cond: [{ $in: ['$status', ['placed', 'confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'out_for_delivery']] }, 1, 0]
            }
          },
          completedOrders: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
          cancelledOrders: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
          revenue: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, '$total', 0] } }
        }
      }
    ]),
    Order.aggregate([
      { $match: { restaurant: { $in: restIds }, status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.name', totalQty: { $sum: '$items.quantity' }, totalSales: { $sum: { $multiply: ['$items.quantity', '$items.unitPrice'] } } } },
      { $sort: { totalQty: -1 } },
      { $limit: 5 }
    ]),
    Order.aggregate([
      { $match: { restaurant: { $in: restIds }, status: { $ne: 'cancelled' }, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, orders: { $sum: 1 }, revenue: { $sum: '$total' } } },
      { $sort: { _id: 1 } }
    ]),
    Review.aggregate([
      { $match: { restaurant: { $in: restIds } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }
    ])
  ]);

  const summary = summaryAgg[0] || { totalOrders: 0, pendingOrders: 0, completedOrders: 0, cancelledOrders: 0, revenue: 0 };
  const ratingInfo = ratingAgg[0] || { avgRating: 0, reviewCount: 0 };

  res.json({
    success: true,
    data: {
      ...summary,
      averageRating: ratingInfo.avgRating ? Number(ratingInfo.avgRating.toFixed(1)) : 0,
      reviewCount: ratingInfo.reviewCount,
      topDishes: topDishesAgg,
      dailySales: dailySalesAgg
    }
  });
});

export const getDeliveryEarnings = asyncHandler(async (req, res) => {
  const partnerId = req.user._id;
  const [statsAgg, recentDelivered] = await Promise.all([
    Order.aggregate([
      { $match: { assignedDeliveryPartner: partnerId } },
      {
        $group: {
          _id: null,
          totalAssigned: { $sum: 1 },
          completedDeliveries: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
          activeDeliveries: {
            $sum: { $cond: [{ $in: ['$status', ['ready_for_pickup', 'picked_up', 'out_for_delivery', 'confirmed', 'preparing']] }, 1, 0] }
          },
          totalEarnings: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, { $add: ['$deliveryFee', 25] }, 0] } }
        }
      }
    ]),
    Order.find({ assignedDeliveryPartner: partnerId, status: 'delivered' })
      .sort({ updatedAt: -1 })
      .limit(10)
      .populate('restaurant', 'name address')
  ]);

  const stats = statsAgg[0] || { totalAssigned: 0, completedDeliveries: 0, activeDeliveries: 0, totalEarnings: 0 };
  res.json({
    success: true,
    data: {
      ...stats,
      recentDelivered
    }
  });
});

export const acceptDeliveryAssignment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  if (order.assignedDeliveryPartner?.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'This order is not assigned to you.' });
  }
  order.statusHistory.push({
    status: order.status,
    note: `Delivery partner ${req.user.name} accepted the delivery assignment.`,
    changedAt: new Date()
  });
  await order.save();
  res.json({
    success: true,
    message: 'Delivery assignment accepted!',
    data: await populateOrder(Order.findById(order._id))
  });
});
