import express from 'express';
import { body, validationResult } from 'express-validator';
import Question from '../models/Question.js';
import { authenticate } from '../middleware/auth.js';
import { io } from '../server.js';

const router = express.Router();

// Get all questions for a showcase (Agent only)
router.get('/showcase/:showcaseId', authenticate, async (req, res) => {
  try {
    const { showcaseId } = req.params;
    const questions = await Question.find({ showcaseId })
      .populate('buyerId', 'name email')
      .sort({ createdAt: -1 });

    res.json(questions);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit a question (Buyer only)
router.post(
  '/',
  authenticate,
  [body('text').trim().notEmpty().withMessage('Question text is required'), body('showcaseId').notEmpty().withMessage('Showcase ID is required')],
  async (req, res) => {
    try {
      if (req.user.role !== 'buyer') {
        return res.status(403).json({ message: 'Only buyers can submit questions' });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { text, showcaseId } = req.body;

      const question = new Question({
        showcaseId,
        buyerId: req.user._id,
        text
      });

      await question.save();
      await question.populate('buyerId', 'name email');

      // Emit real-time update
      io.to(`showcase-${showcaseId}`).emit('question-received', {
        question: question.toObject(),
        showcaseId
      });

      res.status(201).json(question);
    } catch (error) {
      console.error('Error creating question:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Mark question as handled (Agent only)
router.patch('/:questionId/handle', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'agent') {
      return res.status(403).json({ message: 'Only agents can handle questions' });
    }

    const question = await Question.findById(req.params.questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    question.status = 'Handled';
    await question.save();

    // Emit real-time update
    io.to(`showcase-${question.showcaseId}`).emit('question-updated', {
      question: question.toObject(),
      showcaseId: question.showcaseId
    });

    res.json(question);
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

