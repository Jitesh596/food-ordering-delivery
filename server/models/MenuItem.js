import mongoose from 'mongoose';

const customizationOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    priceDelta: { type: Number, default: 0, min: 0 }
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', maxlength: 400 },
    category: { type: String, default: 'Popular', trim: true, index: true },
    price: { type: Number, required: true, min: 1 },
    imageUrl: { type: String, default: '' },
    isAvailable: { type: Boolean, default: true, index: true },
    isVegetarian: { type: Boolean, default: false, index: true },
    isBestseller: { type: Boolean, default: false, index: true },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    customizations: {
      sizes: { type: [customizationOptionSchema], default: [] },
      spiceLevels: { type: [String], default: [] },
      addons: { type: [customizationOptionSchema], default: [] }
    }
  },
  { timestamps: true }
);

menuItemSchema.index({ restaurant: 1, name: 1 });
menuItemSchema.index({ name: 'text', category: 'text', description: 'text' });

export default mongoose.model('MenuItem', menuItemSchema);
