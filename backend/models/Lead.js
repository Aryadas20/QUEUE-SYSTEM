import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  showcaseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Showcase',
    required: true
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  expressedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Lead', leadSchema);

