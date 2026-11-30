import Cart from '../models/Cart.js';
import MenuItem from '../models/MenuItem.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate('restaurant', 'name deliveryFee deliveryMinutes minOrderAmount imageUrl coverImage')
    .populate('items.menuItem', 'name price imageUrl isVegetarian isAvailable');
  res.json({ success: true, data: cart || { user: req.user._id, restaurant: null, items: [], couponCode: '' } });
});

export const syncCart = asyncHandler(async (req, res) => {
  const { restaurantId = null, items = [], couponCode = '' } = req.body;
  const sanitized = [];
  for (const entry of items) {
    if (!entry.menuItemId) continue;
    const itemDoc = await MenuItem.findById(entry.menuItemId);
    if (!itemDoc || !itemDoc.isAvailable) continue;
    const qty = Math.min(30, Math.max(1, Number(entry.quantity) || 1));
    sanitized.push({
      menuItem: itemDoc._id,
      quantity: qty,
      selectedSize: entry.selectedSize || '',
      spiceLevel: entry.spiceLevel || '',
      addons: Array.isArray(entry.addons) ? entry.addons : [],
      instructions: String(entry.instructions || '').slice(0, 200),
      unitPrice: Number(entry.unitPrice) > 0 ? Number(entry.unitPrice) : itemDoc.price
    });
  }

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    {
      restaurant: sanitized.length ? restaurantId : null,
      items: sanitized,
      couponCode: String(couponCode || '').trim().toUpperCase()
    },
    { upsert: true, new: true }
  );
  res.json({ success: true, data: cart });
});

export const clearServerCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { restaurant: null, items: [], couponCode: '' },
    { upsert: true }
  );
  res.json({ success: true, message: 'Cart cleared.' });
});
