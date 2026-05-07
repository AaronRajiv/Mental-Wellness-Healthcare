const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const therapistSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  specialization: [{ type: String }],
  bio: { type: String, default: '' },
  experience: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  availability: [{
    day: String,
    slots: [{ startTime: String, endTime: String }]
  }],
  createdAt: { type: Date, default: Date.now }
});

therapistSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

therapistSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Therapist', therapistSchema);
