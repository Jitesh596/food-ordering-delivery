import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function canManageRestaurant(req, restaurantId) {
  if (req.user.role === 'admin') return true;
  const restaurant = await Restaurant.findById(restaurantId).select('owner');
  return Boolean(restaurant && restaurant.owner.toString() === req.user._id.toString());
}

export const getMenuItems = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.restaurantId) filter.restaurant = req.query.restaurantId;
  if (req.query.category && req.query.category !== 'All') {
    filter.category = new RegExp(String(req.query.category), 'i');
  }
  if (req.query.vegetarian === 'true') filter.isVegetarian = true;
  if (req.query.bestseller === 'true') filter.isBestseller = true;
  if (req.query.available === 'false') filter.isAvailable = false;
  else if (req.query.available !== 'all') filter.isAvailable = true;
  if (req.query.search && String(req.query.search).trim()) {
    const pattern = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: pattern }, { category: pattern }, { description: pattern }];
  }

  const sortMap = {
    rating: { rating: -1, isBestseller: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 }
  };
  const sortObj = sortMap[req.query.sort] || { isBestseller: -1, category: 1, name: 1 };
  const limitNum = req.query.limit ? Math.min(100, Math.max(1, Number(req.query.limit))) : 200;

  const items = await MenuItem.find(filter)
    .populate('restaurant', 'name cuisine deliveryFee deliveryMinutes isOpen imageUrl')
    .sort(sortObj)
    .limit(limitNum);
  res.json({ success: true, data: items });
});

export const createMenuItem = asyncHandler(async (req, res) => {
  const { restaurant, name, price, description, category, isAvailable, isVegetarian } = req.body;
  const imageUrl = req.file ? `/images/dishes/${req.file.filename}` : (req.body.imageUrl || '');
  if (!restaurant || !name || price === undefined) {
    return res.status(400).json({ success: false, message: 'Restaurant, name and price are required.' });
  }
  if (!(await canManageRestaurant(req, restaurant))) {
    return res.status(403).json({ success: false, message: 'You cannot manage this restaurant.' });
  }
  const item = await MenuItem.create({
    restaurant,
    name,
    price,
    description,
    category,
    imageUrl,
    isAvailable,
    isVegetarian
  });
  res.status(201).json({ success: true, message: 'Menu item created.', data: item });
});

export const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Menu item not found.' });
  }
  if (!(await canManageRestaurant(req, item.restaurant))) {
    return res.status(403).json({ success: false, message: 'You cannot manage this menu item.' });
  }
  const allowed = ['name', 'description', 'category', 'price', 'imageUrl', 'isAvailable', 'isVegetarian'];
  allowed.forEach(key => {
    if (req.body[key] !== undefined) item[key] = req.body[key];
  });
  if (req.file) {
    item.imageUrl = `/images/dishes/${req.file.filename}`;
  }
  await item.save();
  res.json({ success: true, message: 'Menu item updated.', data: item });
});

export const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Menu item not found.' });
  }
  if (!(await canManageRestaurant(req, item.restaurant))) {
    return res.status(403).json({ success: false, message: 'You cannot manage this menu item.' });
  }
  await item.deleteOne();
  res.json({ success: true, message: 'Menu item deleted.' });
});
