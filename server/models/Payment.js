import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, enum: ['cash', 'upi', 'card', 'mock_online'], required: true },
    status: { type: String, enum: ['pending', 'paid', 'refunded', 'failed'], default: 'pending', index: true },
    transactionRef: { type: String, required: true, unique: true },
    isSimulated: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
