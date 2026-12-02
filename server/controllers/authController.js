import crypto from 'node:crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import { signToken, signRefreshToken, verifyRefreshToken } from '../utils/token.js';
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
  const refreshToken = signRefreshToken({ _id: new mongoose.Types.ObjectId() });
  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone,
    defaultAddress,
    role: 'customer'
  });
  const accessToken = signToken(user);
  const actualRefresh = signRefreshToken(user);
  user.refreshTokens = [actualRefresh];
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user, token: accessToken, refreshToken: actualRefresh }
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }
  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password +refreshTokens');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password.' });
  }
  if (user.isActive === false) {
    return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact support.' });
  }
  const accessToken = signToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokens = [...(user.refreshTokens || []).slice(-4), refreshToken];
  await user.save();

  res.json({
    success: true,
    message: 'Login successful.',
    data: { user, token: accessToken, refreshToken }
  });
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ success: false, message: 'Refresh token is required.' });
  }
  try {
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.id).select('+refreshTokens');
    if (!user || user.isActive === false || !(user.refreshTokens || []).includes(refreshToken)) {
      return res.status(401).json({ success: false, message: 'Invalid or revoked refresh token.' });
    }
    const newAccessToken = signToken(user);
    res.json({ success: true, data: { token: newAccessToken } });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
});

export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body || {};
  if (refreshToken && req.user) {
    await User.findByIdAndUpdate(req.user._id, { $pull: { refreshTokens: refreshToken } });
  }
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const getMe = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, defaultAddress, profileImage } = req.body;
  if (name !== undefined) {
    const trimmed = String(name).trim();
    if (trimmed.length < 2) {
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
    }
    req.user.name = trimmed;
  }
  if (phone !== undefined) req.user.phone = String(phone).trim();
  if (defaultAddress !== undefined) req.user.defaultAddress = String(defaultAddress).trim();
  if (profileImage !== undefined) req.user.profileImage = String(profileImage).trim();
  await req.user.save();
  res.json({ success: true, message: 'Profile updated successfully.', data: { user: req.user } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Current password and new password are required.' });
  }
  if (String(newPassword).length < 8) {
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
  }
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated successfully.' });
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

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  if (!mongoose.isValidObjectId(itemId)) {
    return res.status(400).json({ success: false, message: 'Invalid dish ID.' });
  }
  const exists = await MenuItem.exists({ _id: itemId });
  if (!exists) {
    return res.status(404).json({ success: false, message: 'Dish not found.' });
  }
  const current = (req.user.wishlist || []).map(id => id.toString());
  const already = current.includes(itemId);
  if (already) {
    req.user.wishlist = req.user.wishlist.filter(id => id.toString() !== itemId);
  } else {
    req.user.wishlist.push(itemId);
  }
  await req.user.save();
  res.json({
    success: true,
    message: already ? 'Removed from wishlist.' : 'Saved to wishlist.',
    data: { wishlist: req.user.wishlist }
  });
});

export const toggleOnlineStatus = asyncHandler(async (req, res) => {
  req.user.isOnline = req.body.isOnline !== undefined ? Boolean(req.body.isOnline) : !req.user.isOnline;
  await req.user.save();
  res.json({
    success: true,
    message: req.user.isOnline ? 'You are now Online.' : 'You are now Offline.',
    data: { isOnline: req.user.isOnline }
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required.' });
  }
  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  if (!user) {
    // Return generic message to prevent email enumeration
    return res.json({
      success: true,
      message: 'If an account exists for that email, a password reset code has been generated.'
    });
  }
  const rawToken = crypto.randomBytes(4).toString('hex').toUpperCase();
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  res.json({
    success: true,
    message: 'Password reset code generated (valid for 15 minutes).',
    // Demo/sandbox environment returns the reset code directly since no SMTP server is configured
    data: process.env.NODE_ENV === 'production' ? undefined : { resetCode: rawToken }
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, resetCode, newPassword } = req.body;
  if (!email || !resetCode || !newPassword) {
    return res.status(400).json({ success: false, message: 'Email, reset code, and new password are required.' });
  }
  if (String(newPassword).length < 8) {
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
  }
  const hashedToken = crypto.createHash('sha256').update(String(resetCode).trim().toUpperCase()).digest('hex');
  const user = await User.findOne({
    email: String(email).trim().toLowerCase(),
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() }
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    return res.status(400).json({ success: false, message: 'Invalid or expired reset code.' });
  }
  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Password has been reset successfully. You can now sign in.' });
});
