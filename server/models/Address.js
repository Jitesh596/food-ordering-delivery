import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    label: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' },
    street: { type: String, required: true, trim: true, maxlength: 250 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, trim: true, default: '', maxlength: 80 },
    pincode: { type: String, trim: true, default: '', maxlength: 16 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    landmark: { type: String, trim: true, default: '', maxlength: 150 },
    isDefault: { type: Boolean, default: false }
  },
  { timestamps: true }
);

addressSchema.index({ user: 1, isDefault: -1 });

export default mongoose.model('Address', addressSchema);
