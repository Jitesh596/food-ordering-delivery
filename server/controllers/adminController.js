import User from '../models/User.js';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Review from '../models/Review.js';
import FoodCategory from '../models/FoodCategory.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [users, restaurants, menuItems, orderCount, revenueRows, statusRows, recentOrders] = await Promise.all([
    User.countDocuments(),
    Restaurant.countDocuments(),
    MenuItem.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]),
    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('customer', 'name')
      .populate('restaurant', 'name')
  ]);
  res.json({
    success: true,
    data: {
      users,
      restaurants,
      menuItems,
      orders: orderCount,
      revenue: revenueRows[0]?.total || 0,
      orderStatuses: statusRows,
      recentOrders
    }
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role && req.query.role !== 'all') {
    filter.role = req.query.role;
  }
  if (req.query.search) {
    const pattern = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }, { phone: pattern }];
  }
  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .select('name email phone defaultAddress role isActive createdAt')
    .limit(200);
  res.json({ success: true, data: users });
});

export const createStaffUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone = '', role } = req.body;
  if (!name || !email || !password || !['restaurant', 'delivery', 'admin'].includes(role)) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, password and a staff role (restaurant, delivery or admin) are required.'
    });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ success: false, message: 'Password must contain at least 8 characters.' });
  }
  const user = await User.create({
    name,
    email: String(email).trim().toLowerCase(),
    password,
    phone,
    role
  });
  res.status(201).json({ success: true, message: 'Staff account created.', data: user });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['customer', 'restaurant', 'delivery', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role.' });
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  );
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  res.json({ success: true, message: 'User role updated.', data: user });
});

export const getDeliveryPartners = asyncHandler(async (req, res) => {
  const partners = await User.find({ role: 'delivery' })
    .select('name email phone')
    .sort({ name: 1 });
  res.json({ success: true, data: partners });
});

export const getDailyOrderAnalytics = asyncHandler(async (req, res) => {
  const rows = await Order.aggregate([
    { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        orders: { $sum: 1 },
        sales: { $sum: '$total' }
      }
    },
    { $sort: { _id: 1 } }
  ]);
  res.json({ success: true, data: rows });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  user.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !user.isActive;
  await user.save();
  res.json({
    success: true,
    message: user.isActive ? 'User activated.' : 'User deactivated.',
    data: user
  });
});

export const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('customer', 'name email')
    .populate('restaurant', 'name')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ success: true, data: reviews });
});

export const deleteReviewAdmin = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }
  res.json({ success: true, message: 'Review removed.' });
});

export const createCategoryAdmin = asyncHandler(async (req, res) => {
  const { name, description = '', imageUrl = '/images/dishes/fallback-food.jpg', sortOrder = 20 } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Category name is required.' });
  }
  const slug = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const category = await FoodCategory.create({ name: String(name).trim(), slug, description, imageUrl, sortOrder });
  res.status(201).json({ success: true, message: 'Category created.', data: category });
});

export const deleteCategoryAdmin = asyncHandler(async (req, res) => {
  const category = await FoodCategory.findByIdAndDelete(req.params.id);
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }
  res.json({ success: true, message: 'Category deleted.' });
});
