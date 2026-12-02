import express from 'express';
import {
  register,
  login,
  refreshAccessToken,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  toggleFavorite,
  toggleWishlist,
  toggleOnlineStatus
} from '../controllers/authController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshAccessToken);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/favorites/:restaurantId', protect, toggleFavorite);
router.post('/wishlist/:itemId', protect, toggleWishlist);
router.patch('/online', protect, allowRoles('delivery'), toggleOnlineStatus);

export default router;
