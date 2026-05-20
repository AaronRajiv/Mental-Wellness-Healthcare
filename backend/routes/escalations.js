const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const Escalation = require('../models/Escalation');
const Appointment = require('../models/Appointment');

// Get all pending escalations
router.get('/', auth, checkRole(['therapist', 'admin']), async (req, res) => {
  try {
    const escalations = await Escalation.find({ status: 'pending' })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json(escalations);
  } catch (err) {
    console.error('Fetch escalations error:', err);
    res.status(500).json({ error: 'Unable to fetch escalations' });
  }
});

// Claim an escalation
router.post('/:id/claim', auth, checkRole(['therapist', 'admin']), async (req, res) => {
  try {
    const escalationId = req.params.id;
    const therapistId = req.user._id;

    const escalation = await Escalation.findById(escalationId);
    if (!escalation) {
      return res.status(404).json({ error: 'Escalation not found' });
    }

    if (escalation.status === 'claimed') {
      return res.status(400).json({ error: 'Escalation already claimed' });
    }

    // Mark as claimed
    escalation.status = 'claimed';
    escalation.claimedBy = therapistId;
    await escalation.save();

    // Create a confirmed appointment to allow direct messaging
    const newAppointment = new Appointment({
      userId: escalation.userId,
      therapistId: therapistId,
      startDateTime: new Date(), // Immediate
      sessionType: 'chat',
      notes: 'URGENT ESCALATION',
      status: 'confirmed'
    });
    
    await newAppointment.save();

    res.json({ message: 'Escalation claimed successfully', appointment: newAppointment });
  } catch (err) {
    console.error('Claim escalation error:', err);
    res.status(500).json({ error: 'Unable to claim escalation' });
  }
});

module.exports = router;
