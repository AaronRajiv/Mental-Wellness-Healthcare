const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
  therapistId: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapist', required: true },
  date: { type: Date, required: true }, // Date without time
  startTime: { type: String, required: true }, // HH:mm format
  endTime: { type: String, required: true }, // HH:mm format
  isBooked: { type: Boolean, default: false },
  bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', default: null },
  createdAt: { type: Date, default: Date.now },
  // Combination of therapist, date, and startTime should be unique
  uniqueSlot: { type: String, unique: true }
});

// Set unique slot identifier before saving
timeSlotSchema.pre('save', function(next) {
  this.uniqueSlot = `${this.therapistId}-${this.date.toISOString().split('T')[0]}-${this.startTime}`;
  next();
});

module.exports = mongoose.model('TimeSlot', timeSlotSchema);
