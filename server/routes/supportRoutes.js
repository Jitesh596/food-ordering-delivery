import express from 'express';
import { getMyTickets, createTicket, getAllTicketsAdmin, updateTicketAdmin } from '../controllers/supportController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/my', getMyTickets);
router.post('/', createTicket);
router.get('/', allowRoles('admin'), getAllTicketsAdmin);
router.patch('/:id', allowRoles('admin'), updateTicketAdmin);

export default router;
