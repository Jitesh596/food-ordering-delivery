import mongoose from 'mongoose';
import Address from '../models/Address.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, data: addresses });
});

export const createAddress = asyncHandler(async (req, res) => {
  const { label = 'Home', street, city, state = '', pincode = '', phone, landmark = '', isDefault = false } = req.body;
  if (!street || !city || !phone) {
    return res.status(400).json({ success: false, message: 'Street, city and phone are required.' });
  }
  if (isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }
  const count = await Address.countDocuments({ user: req.user._id });
  const address = await Address.create({
    user: req.user._id,
    label,
    street,
    city,
    state,
    pincode,
    phone,
    landmark,
    isDefault: count === 0 ? true : Boolean(isDefault)
  });
  res.status(201).json({ success: true, message: 'Address saved.', data: address });
});

export const updateAddress = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid address ID.' });
  }
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) {
    return res.status(404).json({ success: false, message: 'Address not found.' });
  }
  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }
  const allowed = ['label', 'street', 'city', 'state', 'pincode', 'phone', 'landmark', 'isDefault'];
  allowed.forEach(key => {
    if (req.body[key] !== undefined) address[key] = req.body[key];
  });
  await address.save();
  res.json({ success: true, message: 'Address updated.', data: address });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid address ID.' });
  }
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) {
    return res.status(404).json({ success: false, message: 'Address not found.' });
  }
  res.json({ success: true, message: 'Address deleted.' });
});
