import express from 'express';
import Lead from '../models/Lead.js';
import { authenticate } from '../middleware/auth.js';
import { io } from '../server.js';

const router = express.Router();

// Get all leads for a showcase (Agent only)
router.get('/showcase/:showcaseId', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'agent') {
      return res.status(403).json({ message: 'Only agents can view leads' });
    }

    const { showcaseId } = req.params;
    const leads = await Lead.find({ showcaseId })
      .populate('buyerId', 'name email phone budget intent')
      .sort({ expressedAt: -1 });

    res.json(leads);
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Express interest (Buyer only)
router.post('/', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'buyer') {
      return res.status(403).json({ message: 'Only buyers can express interest' });
    }

    const { showcaseId } = req.body;

    // Check if already expressed interest
    const existingLead = await Lead.findOne({
      showcaseId,
      buyerId: req.user._id
    });

    if (existingLead) {
      return res.status(400).json({ message: 'Interest already expressed' });
    }

    const lead = new Lead({
      showcaseId,
      buyerId: req.user._id
    });

    await lead.save();
    await lead.populate('buyerId', 'name email phone budget intent');

    // Emit real-time update
    io.to(`showcase-${showcaseId}`).emit('lead-received', {
      lead: lead.toObject(),
      showcaseId
    });

    res.status(201).json(lead);
  } catch (error) {
    console.error('Error creating lead:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

