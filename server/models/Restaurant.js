import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 600 },
    cuisine: { type: String, required: true, trim: true, index: true },
    imageUrl: { type: String, default: '' },
    address: { type: String, required: true, trim: true },
    deliveryMinutes: { type: Number, default: 35, min: 10, max: 180 },
    deliveryFee: { type: Number, default: 30, min: 0 },
    isOpen: { type: Boolean, default: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
  },
  { timestamps: true }
);

restaurantSchema.index({ name: 'text', cuisine: 'text', description: 'text' });

export default mongoose.model('Restaurant', restaurantSchema);
