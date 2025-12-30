import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  showcaseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Showcase',
    required: true
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['New', 'Handled'],
    default: 'New'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Question', questionSchema);

