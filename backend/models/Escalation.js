const mongoose = require('mongoose');

const escalationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  triggerMessage: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'claimed'],
    default: 'pending'
  },
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Therapist',
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Escalation', escalationSchema);
