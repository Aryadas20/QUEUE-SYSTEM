import express from 'express';
import { body, validationResult } from 'express-validator';
import Showcase from '../models/Showcase.js';
import { authenticate } from '../middleware/auth.js';
import { io } from '../server.js';

const router = express.Router();

// Create a showcase (Agent only)
router.post(
  '/',
  authenticate,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('scheduledTime').notEmpty().withMessage('Scheduled time is required')
  ],
  async (req, res) => {
    try {
      if (req.user.role !== 'agent') {
        return res.status(403).json({ message: 'Only agents can create showcases' });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, location, scheduledTime, streamUrl } = req.body;

      const showcase = new Showcase({
        title,
        location,
        scheduledTime: new Date(scheduledTime),
        agentId: req.user._id,
        streamUrl
      });

      await showcase.save();
      res.status(201).json(showcase);
    } catch (error) {
      console.error('Error creating showcase:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Get all showcases
router.get('/', async (req, res) => {
  try {
    const showcases = await Showcase.find()
      .populate('agentId', 'name email')
      .sort({ scheduledTime: -1 });

    res.json(showcases);
  } catch (error) {
    console.error('Error fetching showcases:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get a specific showcase
router.get('/:id', async (req, res) => {
  try {
    const showcase = await Showcase.findById(req.params.id).populate('agentId', 'name email');

    if (!showcase) {
      return res.status(404).json({ message: 'Showcase not found' });
    }

    res.json(showcase);
  } catch (error) {
    console.error('Error fetching showcase:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update showcase live status (Agent only)
router.patch('/:id/live', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'agent') {
      return res.status(403).json({ message: 'Only agents can control live status' });
    }

    const showcase = await Showcase.findById(req.params.id);
    if (!showcase) {
      return res.status(404).json({ message: 'Showcase not found' });
    }

    if (showcase.agentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to control this showcase' });
    }

    showcase.isLive = req.body.isLive;
    await showcase.save();

    // Emit real-time update
    io.to(`showcase-${showcase._id}`).emit('showcase-status-updated', {
      showcaseId: showcase._id,
      isLive: showcase.isLive
    });

    res.json(showcase);
  } catch (error) {
    console.error('Error updating showcase:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

