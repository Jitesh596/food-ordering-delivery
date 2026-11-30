import mongoose from 'mongoose';

const deliveryAssignmentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: ['assigned', 'accepted', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'assigned',
      index: true
    },
    payoutAmount: { type: Number, default: 45, min: 0 },
    acceptedAt: { type: Date, default: null },
    pickedUpAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export default mongoose.model('DeliveryAssignment', deliveryAssignmentSchema);
