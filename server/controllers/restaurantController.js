import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import FoodCategory from '../models/FoodCategory.js';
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

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await FoodCategory.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
  res.json({ success: true, data: categories });
});

export const getRestaurants = asyncHandler(async (req, res) => {
  const {
    search = '',
    cuisine = '',
    category = '',
    city = '',
    pureVeg = '',
    nonVeg = '',
    minRating = '',
    maxDeliveryMinutes = '',
    hasOffers = '',
    openNow = '',
    minPrice = '',
    maxPrice = '',
    sort = 'recommended',
    page = 1,
    limit = 50
  } = req.query;

  const filter = { approvalStatus: 'approved' };

  if (openNow === 'true') {
    filter.isOpen = true;
  }
  if (pureVeg === 'true') {
    filter.isPureVeg = true;
  } else if (nonVeg === 'true') {
    filter.isPureVeg = false;
  }
  if (city && city !== 'All') {
    filter.city = new RegExp(`^${escapeRegex(city)}$`, 'i');
  }
  if (cuisine && cuisine !== 'All') {
    const cRegex = new RegExp(escapeRegex(cuisine), 'i');
    filter.$and = filter.$and || [];
    filter.$and.push({ $or: [{ cuisine: cRegex }, { cuisines: cRegex }] });
  }
  if (hasOffers === 'true') {
    filter.offersText = { $exists: true, $ne: '' };
  }
  if (maxDeliveryMinutes) {
    filter.deliveryMinutes = { $lte: Number(maxDeliveryMinutes) || 30 };
  }
  if (minPrice || maxPrice) {
    filter.priceForTwo = {};
    if (minPrice) filter.priceForTwo.$gte = Number(minPrice);
    if (maxPrice) filter.priceForTwo.$lte = Number(maxPrice);
  }

  if (category && category !== 'All') {
    const catRegex = new RegExp(`^${escapeRegex(category)}$`, 'i');
    const matchingRestIds = await MenuItem.distinct('restaurant', { category: catRegex, isAvailable: true });
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [{ _id: { $in: matchingRestIds } }, { cuisines: catRegex }, { cuisine: catRegex }]
    });
  }

  if (search && String(search).trim()) {
    const pattern = new RegExp(escapeRegex(String(search).trim()), 'i');
    const dishRestIds = await MenuItem.distinct('restaurant', {
      $or: [{ name: pattern }, { category: pattern }, { description: pattern }]
    });
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { name: pattern },
        { cuisine: pattern },
        { cuisines: pattern },
        { description: pattern },
        { city: pattern },
        { _id: { $in: dishRestIds } }
      ]
    });
  }

  const restaurants = await Restaurant.find(filter).sort({ createdAt: 1 });
  let enriched = await attachRatings(restaurants);

  if (minRating) {
    const minR = Number(minRating);
    enriched = enriched.filter(r => (r.averageRating || 0) >= minR);
  }

  // Sort dynamically
  if (sort === 'fastest') {
    enriched.sort((a, b) => a.deliveryMinutes - b.deliveryMinutes);
  } else if (sort === 'fee') {
    enriched.sort((a, b) => a.deliveryFee - b.deliveryFee);
  } else if (sort === 'rating') {
    enriched.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
  } else if (sort === 'popular') {
    enriched.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0) || (b.averageRating || 0) - (a.averageRating || 0));
  } else if (sort === 'price_asc') {
    enriched.sort((a, b) => (a.priceForTwo || 400) - (b.priceForTwo || 400));
  } else if (sort === 'price_desc') {
    enriched.sort((a, b) => (b.priceForTwo || 400) - (a.priceForTwo || 400));
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const total = enriched.length;
  const paged = enriched.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({
    success: true,
    data: paged,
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
  const { name, cuisine, address, description, deliveryMinutes, deliveryFee, isOpen, owner } = req.body;
  const imageUrl = req.file
    ? `/images/restaurants/${req.file.filename}`
    : (req.body.imageUrl || '');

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
  const allowed = [
    'name',
    'description',
    'cuisine',
    'cuisines',
    'imageUrl',
    'coverImage',
    'logoUrl',
    'address',
    'city',
    'phone',
    'openingTime',
    'closingTime',
    'deliveryMinutes',
    'deliveryFee',
    'priceForTwo',
    'minOrderAmount',
    'isPureVeg',
    'offersText',
    'isOpen'
  ];
  allowed.forEach(key => {
    if (req.body[key] !== undefined) restaurant[key] = req.body[key];
  });
  if (req.file) {
    restaurant.imageUrl = `/images/restaurants/${req.file.filename}`;
    restaurant.coverImage = restaurant.imageUrl;
  }
  await restaurant.save();
  res.json({ success: true, message: 'Restaurant updated.', data: restaurant });
});

export const updateApprovalStatus = asyncHandler(async (req, res) => {
  const { approvalStatus } = req.body;
  if (!['pending', 'approved', 'rejected', 'suspended'].includes(approvalStatus)) {
    return res.status(400).json({ success: false, message: 'Invalid approval status.' });
  }
  const restaurant = await Restaurant.findByIdAndUpdate(
    req.params.id,
    { approvalStatus },
    { new: true }
  );
  if (!restaurant) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }
  res.json({ success: true, message: `Restaurant ${approvalStatus}.`, data: restaurant });
});

export const getRestaurantMenu = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }
  const menu = await MenuItem.find({ restaurant: restaurant._id }).sort({ isBestseller: -1, category: 1, name: 1 });
  res.json({ success: true, data: { restaurant, menu } });
});

export const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
  if (!restaurant) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }
  await MenuItem.deleteMany({ restaurant: restaurant._id });
  res.json({ success: true, message: 'Restaurant and its menu items deleted.' });
});
