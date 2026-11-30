import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 600 },
    cuisine: { type: String, required: true, trim: true, index: true },
    cuisines: { type: [String], default: [] },
    imageUrl: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    address: { type: String, required: true, trim: true },
    city: { type: String, default: 'Delhi NCR', trim: true, index: true },
    phone: { type: String, default: '+91 98765 43210', trim: true },
    openingTime: { type: String, default: '09:00' },
    closingTime: { type: String, default: '23:00' },
    deliveryMinutes: { type: Number, default: 35, min: 10, max: 180 },
    deliveryFee: { type: Number, default: 30, min: 0 },
    priceForTwo: { type: Number, default: 450, min: 50 },
    minOrderAmount: { type: Number, default: 99, min: 0 },
    isPureVeg: { type: Boolean, default: false, index: true },
    offersText: { type: String, default: '', maxlength: 120 },
    isOpen: { type: Boolean, default: true, index: true },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'approved',
      index: true
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
  },
  { timestamps: true }
);

restaurantSchema.index({ name: 'text', cuisine: 'text', description: 'text', city: 'text' });

export default mongoose.model('Restaurant', restaurantSchema);
