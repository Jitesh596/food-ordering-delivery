import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1, max: 30 },
    unitPrice: { type: Number, required: true, min: 0 },
    customizationSummary: { type: String, default: '' }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    items: { type: [orderItemSchema], validate: v => Array.isArray(v) && v.length > 0 },
    deliveryAddress: { type: String, required: true, trim: true, maxlength: 400 },
    phone: { type: String, required: true, trim: true },
    cookingInstructions: { type: String, default: '', maxlength: 300 },
    deliveryInstructions: { type: String, default: '', maxlength: 300 },
    rejectionReason: { type: String, default: '', maxlength: 300 },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: '' },
    deliveryFee: { type: Number, required: true, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    estimatedMinutes: { type: Number, default: 35, min: 10 },
    paymentMethod: { type: String, enum: ['cash', 'upi', 'card', 'mock_online'], default: 'cash' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    status: {
      type: String,
      enum: [
        'placed',
        'confirmed',
        'preparing',
        'ready_for_pickup',
        'picked_up',
        'out_for_delivery',
        'delivered',
        'cancelled'
      ],
      default: 'placed',
      index: true
    },
    assignedDeliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    statusHistory: [{ status: String, note: String, changedAt: { type: Date, default: Date.now } }]
  },
  { timestamps: true }
);

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ restaurant: 1, createdAt: -1 });
orderSchema.index({ assignedDeliveryPartner: 1, status: 1 });

export default mongoose.model('Order', orderSchema);
