import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Review from '../models/Review.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function attachRatings(restaurants) {
  if (!restaurants.length) return [];
  const ids = restaurants.map(r => r._id);
  const ratings = await Review.aggregate([
    { $match: { restaurant: { $in: ids } } },
    { $group: { _id: '$restaurant', averageRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }
  ]);
  const map = new Map(ratings.map(row => [row._id.toString(), row]));
  return restaurants.map(doc => {
    const obj = doc.toObject ? doc.toObject() : doc;
    const stats = map.get(obj._id.toString());
    return {
      ...obj,
      averageRating: stats ? Number(stats.averageRating.toFixed(1)) : null,
      reviewCount: stats ? stats.reviewCount : 0
    };
  });
}

export const getRestaurants = asyncHandler(async (req, res) => {
  const { search = '', cuisine = '', page = 1, limit = 20 } = req.query;
  const filter = { isOpen: true };
  if (cuisine && cuisine !== 'All') {
    filter.cuisine = new RegExp(`^${escapeRegex(cuisine)}$`, 'i');
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { cuisine: pattern }, { description: pattern }];
  }
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const [restaurants, total] = await Promise.all([
    Restaurant.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Restaurant.countDocuments(filter)
  ]);
  const enriched = await attachRatings(restaurants);
  res.json({
    success: true,
    data: enriched,
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
  });
});

export const getMyRestaurants = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { owner: req.user._id };
  const restaurants = await Restaurant.find(filter)
    .populate('owner', 'name email')
    .sort({ createdAt: -1 });
  const enriched = await attachRatings(restaurants);
  res.json({ success: true, data: enriched });
});

export const getRestaurantById = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }
  const [menu, reviews, ratingAgg] = await Promise.all([
    MenuItem.find({ restaurant: restaurant._id, isAvailable: true }).sort({ category: 1, name: 1 }),
    Review.find({ restaurant: restaurant._id }).populate('customer', 'name').sort({ createdAt: -1 }).limit(15),
    Review.aggregate([
      { $match: { restaurant: restaurant._id } },
      { $group: { _id: '$restaurant', averageRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }
    ])
  ]);
  const stats = ratingAgg[0];
  res.json({
    success: true,
    data: {
      restaurant: {
        ...restaurant.toObject(),
        averageRating: stats ? Number(stats.averageRating.toFixed(1)) : null,
        reviewCount: stats ? stats.reviewCount : 0
      },
      menu,
      reviews
    }
  });
});

export const createRestaurant = asyncHandler(async (req, res) => {
  // Support image upload via Multer
  let imageUrl = '';
  if (req.file) {
    // Build relative URL for client access
    imageUrl = `/images/restaurants/${req.file.filename}`;
  } else if (req.body.imageUrl) {
    imageUrl = req.body.imageUrl;
  }

  const { name, cuisine, address, description, imageUrl, deliveryMinutes, deliveryFee, isOpen, owner } = req.body;
  if (!name || !cuisine || !address) {
    return res.status(400).json({ success: false, message: 'Name, cuisine and address are required.' });
  }
  const restaurant = await Restaurant.create({
    name,
    cuisine,
    address,
    description,
    imageUrl,
    deliveryMinutes,
    deliveryFee,
    isOpen,
    owner: req.user.role === 'admin' && owner ? owner : req.user._id
  });
  res.status(201).json({ success: true, message: 'Restaurant created.', data: restaurant });
});

export const updateRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }
  if (req.user.role !== 'admin' && restaurant.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only update your own restaurant.' });
  }
  const allowed = ['name', 'description', 'cuisine', 'imageUrl', 'address', 'deliveryMinutes', 'deliveryFee', 'isOpen'];
  allowed.forEach(key => {
    if (req.body[key] !== undefined) restaurant[key] = req.body[key];
  });
  await restaurant.save();
  res.json({ success: true, message: 'Restaurant updated.', data: restaurant });
});

export const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
  if (!restaurant) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }
  await MenuItem.deleteMany({ restaurant: restaurant._id });
  res.json({ success: true, message: 'Restaurant and its menu items deleted.' });
});
