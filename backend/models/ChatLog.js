const mongoose = require('mongoose');

const chatLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  therapistId: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapist' },
  message: { type: String, required: true },
  sender: { type: String, enum: ['user', 'therapist', 'bot'], default: 'bot' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ChatLog', chatLogSchema);
