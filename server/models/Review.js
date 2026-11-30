import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    foodRating: { type: Number, min: 1, max: 5, default: 5 },
    comment: { type: String, trim: true, default: '', maxlength: 500 },
    photoUrl: { type: String, default: '' },
    restaurantReply: { type: String, trim: true, default: '', maxlength: 400 },
    isReported: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

export default mongoose.model('Review', reviewSchema);
