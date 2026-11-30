import Coupon from '../models/Coupon.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export function computeCouponDiscount(coupon, subtotal, deliveryFee = 0) {
  if (!coupon || !coupon.isActive) {
    return { valid: false, message: 'Coupon is inactive or does not exist.' };
  }
  if (new Date(coupon.expiresAt) < new Date()) {
    return { valid: false, message: 'This coupon has expired.' };
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, message: 'This coupon has reached its usage limit.' };
  }
  if (subtotal < coupon.minOrderValue) {
    return { valid: false, message: `Minimum order value of ₹${coupon.minOrderValue} is required.` };
  }
  let discount = 0;
  if (coupon.discountType === 'flat') {
    discount = Math.min(coupon.discountValue, subtotal);
  } else if (coupon.discountType === 'percent') {
    discount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
  } else if (coupon.discountType === 'free_delivery') {
    discount = deliveryFee;
  }
  return { valid: true, discount: Math.max(0, discount) };
}

export const getActiveCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({
    isActive: true,
    expiresAt: { $gte: new Date() }
  }).sort({ minOrderValue: 1 });
  res.json({ success: true, data: coupons });
});

export const getAllCouponsAdmin = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, data: coupons });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal = 0, deliveryFee = 0 } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, message: 'Coupon code is required.' });
  }
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  const result = computeCouponDiscount(coupon, Number(subtotal), Number(deliveryFee));
  if (!result.valid) {
    return res.status(400).json({ success: false, message: result.message });
  }
  res.json({
    success: true,
    message: `Coupon ${coupon.code} applied! You saved ₹${result.discount}.`,
    data: { coupon, discount: result.discount }
  });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const { code, title, description, discountType, discountValue, maxDiscount, minOrderValue, usageLimit, expiresAt } = req.body;
  if (!code || !title || !discountType || discountValue === undefined || !expiresAt) {
    return res.status(400).json({ success: false, message: 'Code, title, discountType, discountValue and expiresAt are required.' });
  }
  const normalized = String(code).trim().toUpperCase();
  if (await Coupon.exists({ code: normalized })) {
    return res.status(409).json({ success: false, message: 'Coupon code already exists.' });
  }
  const coupon = await Coupon.create({
    code: normalized,
    title,
    description,
    discountType,
    discountValue: Number(discountValue),
    maxDiscount: Number(maxDiscount || 0),
    minOrderValue: Number(minOrderValue || 0),
    usageLimit: Number(usageLimit || 500),
    expiresAt
  });
  res.status(201).json({ success: true, message: 'Coupon created.', data: coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Coupon not found.' });
  }
  const allowed = ['title', 'description', 'discountType', 'discountValue', 'maxDiscount', 'minOrderValue', 'usageLimit', 'expiresAt', 'isActive'];
  allowed.forEach(key => {
    if (req.body[key] !== undefined) coupon[key] = req.body[key];
  });
  await coupon.save();
  res.json({ success: true, message: 'Coupon updated.', data: coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Coupon not found.' });
  }
  res.json({ success: true, message: 'Coupon deleted.' });
});
