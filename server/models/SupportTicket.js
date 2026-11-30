import mongoose from 'mongoose';

const supportTicketSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    subject: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open', index: true },
    adminReply: { type: String, trim: true, default: '', maxlength: 1000 },
    resolvedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

supportTicketSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('SupportTicket', supportTicketSchema);
