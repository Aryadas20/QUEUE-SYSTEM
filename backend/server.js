import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.js';
import questionRoutes from './routes/questions.js';
import leadRoutes from './routes/leads.js';
import showcaseRoutes from './routes/showcase.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/live-showcase')
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/showcase', showcaseRoutes);

// Socket.io for real-time updates
io.on('connection', (socket) => {
  console.log('👤 User connected:', socket.id);

  socket.on('join-showcase', (showcaseId) => {
    socket.join(`showcase-${showcaseId}`);
    console.log(`User ${socket.id} joined showcase ${showcaseId}`);
  });

  socket.on('new-question', (data) => {
    socket.to(`showcase-${data.showcaseId}`).emit('question-received', data);
  });

  socket.on('new-lead', (data) => {
    socket.to(`showcase-${data.showcaseId}`).emit('lead-received', data);
  });

  socket.on('question-handled', (data) => {
    socket.to(`showcase-${data.showcaseId}`).emit('question-updated', data);
  });

  socket.on('disconnect', () => {
    console.log('👤 User disconnected:', socket.id);
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

export { io };

