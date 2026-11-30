import SupportTicket from '../models/SupportTicket.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyTickets = asyncHandler(async (req, res) => {
  const tickets = await SupportTicket.find({ user: req.user._id })
    .populate('order', 'orderNumber total status')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: tickets });
});

export const createTicket = asyncHandler(async (req, res) => {
  const { orderId = null, subject, message } = req.body;
  if (!subject || !message) {
    return res.status(400).json({ success: false, message: 'Subject and message are required.' });
  }
  const ticket = await SupportTicket.create({
    user: req.user._id,
    order: orderId || null,
    subject,
    message
  });
  res.status(201).json({ success: true, message: 'Support ticket submitted.', data: ticket });
});

export const getAllTicketsAdmin = asyncHandler(async (req, res) => {
  const tickets = await SupportTicket.find()
    .populate('user', 'name email role')
    .populate('order', 'orderNumber total status')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: tickets });
});

export const updateTicketAdmin = asyncHandler(async (req, res) => {
  const { status, adminReply } = req.body;
  const ticket = await SupportTicket.findById(req.params.id);
  if (!ticket) {
    return res.status(404).json({ success: false, message: 'Support ticket not found.' });
  }
  if (status) ticket.status = status;
  if (adminReply !== undefined) ticket.adminReply = adminReply;
  if (status === 'resolved' && !ticket.resolvedAt) ticket.resolvedAt = new Date();
  await ticket.save();
  res.json({ success: true, message: 'Support ticket updated.', data: ticket });
});
