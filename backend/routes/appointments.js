const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const Appointment = require('../models/Appointment');
const TimeSlot = require('../models/TimeSlot');

// Generate pre-made time slots for a therapist (helper function)
const generateDefaultSlots = async (therapistId) => {
  const slots = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() + 1); // Start from tomorrow

  // Generate slots for next 30 days
  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
    const slotDate = new Date(startDate);
    slotDate.setDate(slotDate.getDate() + dayOffset);

    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (slotDate.getDay() === 0 || slotDate.getDay() === 6) continue;

    // Generate 8 slots per day: 9am, 10am, 11am, 12pm, 1pm, 2pm, 3pm, 4pm
    const timeSlots = [
      { start: '09:00', end: '10:00' },
      { start: '10:00', end: '11:00' },
      { start: '11:00', end: '12:00' },
      { start: '12:00', end: '13:00' },
      { start: '13:00', end: '14:00' },
      { start: '14:00', end: '15:00' },
      { start: '15:00', end: '16:00' },
      { start: '16:00', end: '17:00' }
    ];

    for (const timeSlot of timeSlots) {
      const uniqueSlot = `${therapistId}-${slotDate.toISOString().split('T')[0]}-${timeSlot.start}`;
      
      try {
        await TimeSlot.findOneAndUpdate(
          { uniqueSlot },
          {
            $setOnInsert: {
              therapistId,
              date: slotDate,
              startTime: timeSlot.start,
              endTime: timeSlot.end,
              isBooked: false,
              uniqueSlot
            }
          },
          { upsert: true, new: true }
        );
      } catch (err) {
        // Duplicate key error is acceptable for upsert
        if (err.code !== 11000) throw err;
      }
    }
  }
};

const getSlotDateQuery = (date) => {
  if (date) {
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);
    return { $gte: startDate, $lt: endDate };
  }

  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 7);
  return { $gte: startDate, $lt: endDate };
};

// GET all upcoming slots for a therapist, including booked slots
router.get('/slots/:therapistId', async (req, res) => {
  try {
    const { therapistId } = req.params;
    const { date } = req.query; // Optional: filter by specific date (YYYY-MM-DD)
    const query = {
      therapistId,
      date: getSlotDateQuery(date)
    };

    let slots = await TimeSlot.find(query)
      .select('-bookedBy')
      .sort({ date: 1, startTime: 1 });

    // Ensure slots exist
    if (slots.length === 0) {
      await generateDefaultSlots(therapistId);
      slots = await TimeSlot.find(query)
        .select('-bookedBy')
        .sort({ date: 1, startTime: 1 });
    }

    res.json(slots);
  } catch (err) {
    console.error('Fetch slots error:', err);
    res.status(500).json({ error: 'Unable to fetch slots' });
  }
});

// GET available slots for a therapist
router.get('/slots/available/:therapistId', async (req, res) => {
  try {
    const { therapistId } = req.params;
    const { date } = req.query; // Optional: filter by specific date (YYYY-MM-DD)
    const query = {
      therapistId,
      isBooked: false,
      date: getSlotDateQuery(date)
    };

    let availableSlots = await TimeSlot.find(query).sort({ date: 1, startTime: 1 });

    // Ensure slots exist
    if (availableSlots.length === 0) {
      await generateDefaultSlots(therapistId);
      availableSlots = await TimeSlot.find(query).sort({ date: 1, startTime: 1 });
    }

    res.json(availableSlots);
  } catch (err) {
    console.error('Fetch available slots error:', err);
    res.status(500).json({ error: 'Unable to fetch available slots' });
  }
});

// GET booked slots for a therapist
router.get('/slots/booked/:therapistId', async (req, res) => {
  try {
    const { therapistId } = req.params;

    const bookedSlots = await TimeSlot.find({ therapistId, isBooked: true })
      .populate('bookedBy', 'name email')
      .sort({ date: 1, startTime: 1 });

    res.json(bookedSlots);
  } catch (err) {
    console.error('Fetch booked slots error:', err);
    res.status(500).json({ error: 'Unable to fetch booked slots' });
  }
});

// GET /api/appointments
router.get('/', auth, async (req, res) => {
  try {
    const query = req.user.role === 'therapist'
      ? { therapistId: req.user._id }
      : { userId: req.user._id };

    const appointments = await Appointment.find(query).populate('therapistId', 'name email').populate('userId', 'name email');
    res.json(appointments);
  } catch (err) {
    console.error('Appointments fetch error:', err);
    res.status(500).json({ error: 'Unable to fetch appointments' });
  }
});

// POST /api/appointments (Book appointment with slot)
router.post('/', auth, async (req, res) => {
  try {
    const { therapistId, slotId, sessionType, notes } = req.body;
    if (!therapistId || !slotId || !sessionType) {
      return res.status(400).json({ error: 'therapistId, slotId, and sessionType are required' });
    }

    // Claim the slot atomically so two users cannot book it at once.
    const slot = await TimeSlot.findOneAndUpdate(
      { _id: slotId, therapistId, isBooked: false },
      { $set: { isBooked: true, bookedBy: req.user._id } },
      { new: true }
    );

    if (!slot) {
      return res.status(409).json({ error: 'This slot has already been booked' });
    }

    // Create appointment
    const appointment = new Appointment({
      userId: req.user._id,
      therapistId,
      startDateTime: new Date(`${slot.date.toISOString().split('T')[0]}T${slot.startTime}:00`),
      sessionType,
      notes,
      status: 'pending'
    });

    await appointment.save();

    // Link the appointment after the slot has been reserved.
    slot.appointmentId = appointment._id;
    await slot.save();

    res.status(201).json({
      appointment,
      slot
    });
  } catch (err) {
    console.error('Appointment creation error:', err);
    res.status(500).json({ error: 'Unable to book appointment' });
  }
});

// Therapist: update one of their appointments
router.put('/:id', auth, checkRole(['therapist']), async (req, res) => {
  try {
    const { status, notes } = req.body;
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      therapistId: req.user._id
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (status) appointment.status = status;
    if (typeof notes === 'string') appointment.notes = notes;
    await appointment.save();

    if (status === 'cancelled') {
      const slot = await TimeSlot.findOne({ appointmentId: appointment._id });
      if (slot) {
        slot.isBooked = false;
        slot.bookedBy = null;
        slot.appointmentId = null;
        await slot.save();
      }
    }

    res.json({ message: 'Appointment updated', appointment });
  } catch (err) {
    console.error('Therapist appointment update error:', err);
    res.status(500).json({ error: 'Unable to update appointment' });
  }
});

// Admin: all appointments
router.get('/admin/all', auth, checkRole(['admin']), async (req, res) => {
  try {
    const appointments = await Appointment.find().populate('therapistId', 'name email').populate('userId', 'name email');
    res.json(appointments);
  } catch (err) {
    console.error('Admin all appointments error:', err);
    res.status(500).json({ error: 'Unable to fetch appointments' });
  }
});

// Admin: update appointment
router.put('/admin/:id', auth, checkRole(['admin']), async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    Object.assign(appointment, req.body);
    await appointment.save();
    res.json({ message: 'Appointment updated' });
  } catch (err) {
    console.error('Admin update appointment error:', err);
    res.status(500).json({ error: 'Unable to update appointment' });
  }
});

// Admin: delete appointment and free up slot
router.delete('/admin/:id', auth, checkRole(['admin']), async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // Free up the slot
    const slot = await TimeSlot.findOne({ appointmentId: appointment._id });
    if (slot) {
      slot.isBooked = false;
      slot.bookedBy = null;
      slot.appointmentId = null;
      await slot.save();
    }

    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Appointment deleted and slot freed' });
  } catch (err) {
    console.error('Admin delete appointment error:', err);
    res.status(500).json({ error: 'Unable to delete appointment' });
  }
});

module.exports = router;
