import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', maxlength: 400 },
    category: { type: String, default: 'Popular', trim: true, index: true },
    price: { type: Number, required: true, min: 1 },
    imageUrl: { type: String, default: '' },
    isAvailable: { type: Boolean, default: true, index: true },
    isVegetarian: { type: Boolean, default: false }
  },
  { timestamps: true }
);

menuItemSchema.index({ restaurant: 1, name: 1 });

export default mongoose.model('MenuItem', menuItemSchema);
