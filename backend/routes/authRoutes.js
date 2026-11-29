import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { signToken } from '../utils/token.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
  if (String(password).length < 8) return res.status(400).json({ success: false, message: 'Password must contain at least 8 characters.' });
  const normalizedEmail = String(email).trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  // Public registration intentionally creates customer accounts only. Staff roles are provisioned by an administrator.
  const user = await User.create({ name, email: normalizedEmail, password, phone, role: 'customer' });
  res.status(201).json({ success: true, message: 'Account created successfully.', data: { user, token: signToken(user) } });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required.' });
  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) return res.status(401).json({ success: false, message: 'Incorrect email or password.' });
  res.json({ success: true, message: 'Login successful.', data: { user, token: signToken(user) } });
}));

router.get('/me', protect, (req, res) => res.json({ success: true, data: { user: req.user } }));

export default router;
