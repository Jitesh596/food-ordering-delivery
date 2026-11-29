import mongoose from 'mongoose';
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import { signToken } from '../utils/token.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone = '', defaultAddress = '' } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ success: false, message: 'Password must contain at least 8 characters.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  }
  // Public registration intentionally creates customer accounts only. Staff roles are provisioned by an administrator.
  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone,
    defaultAddress,
    role: 'customer'
  });
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user, token: signToken(user) }
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }
  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password.' });
  }
  res.json({
    success: true,
    message: 'Login successful.',
    data: { user, token: signToken(user) }
  });
});

export const getMe = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, defaultAddress } = req.body;
  if (name !== undefined) {
    const trimmed = String(name).trim();
    if (trimmed.length < 2) {
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
    }
    req.user.name = trimmed;
  }
  if (phone !== undefined) req.user.phone = String(phone).trim();
  if (defaultAddress !== undefined) req.user.defaultAddress = String(defaultAddress).trim();
  await req.user.save();
  res.json({ success: true, message: 'Profile updated successfully.', data: { user: req.user } });
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const { restaurantId } = req.params;
  if (!mongoose.isValidObjectId(restaurantId)) {
    return res.status(400).json({ success: false, message: 'Invalid restaurant ID.' });
  }
  const exists = await Restaurant.exists({ _id: restaurantId });
  if (!exists) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }
  const current = (req.user.favorites || []).map(id => id.toString());
  const already = current.includes(restaurantId);
  if (already) {
    req.user.favorites = req.user.favorites.filter(id => id.toString() !== restaurantId);
  } else {
    req.user.favorites.push(restaurantId);
  }
  await req.user.save();
  res.json({
    success: true,
    message: already ? 'Removed from favourites.' : 'Saved to favourites.',
    data: { favorites: req.user.favorites }
  });
});
