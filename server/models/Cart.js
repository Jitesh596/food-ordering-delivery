import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    quantity: { type: Number, required: true, min: 1, max: 30 },
    selectedSize: { type: String, default: '' },
    spiceLevel: { type: String, default: '' },
    addons: { type: [String], default: [] },
    instructions: { type: String, default: '', maxlength: 200 },
    unitPrice: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
    items: { type: [cartItemSchema], default: [] },
    couponCode: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);
