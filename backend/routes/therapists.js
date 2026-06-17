const express = require('express');
const jwt = require('jsonwebtoken');
const { auth, checkRole } = require('../middleware/auth');
const Therapist = require('../models/Therapist');
const router = express.Router();

// Therapist login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const therapist = await Therapist.findOne({ email: email.trim().toLowerCase() });
    if (!therapist) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    let isMatch = await therapist.comparePassword(password);
    if (!isMatch && therapist.password === password) {
      isMatch = true;
      therapist.password = password;
      await therapist.save();
    }
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: therapist._id, role: 'therapist' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: therapist._id,
        name: therapist.name,
        email: therapist.email,
        role: 'therapist'
      }
    });
  } catch (err) {
    console.error('Therapist login error:', err);
    res.status(500).json({ error: 'Unable to login therapist' });
  }
});

// GET /api/therapists?search=...
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { specialization: { $regex: search, $options: 'i' } }
          ]
        }
      : {};
    const therapists = await Therapist.find(query).select('-password');
    res.json(therapists);
  } catch (err) {
    console.error('Error fetching therapists:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/therapists/:id
router.get('/:id', async (req, res) => {
  try {
    const therapist = await Therapist.findById(req.params.id).select('-password');
    if (!therapist) {
      return res.status(404).json({ message: 'Therapist not found' });
    }

    res.json(therapist);
  } catch (err) {
    console.error('Get therapist error:', err);
    res.status(500).json({ error: 'Unable to fetch therapist' });
  }
});

// Admin: Create therapist
router.post('/', auth, checkRole(['admin']), async (req, res) => {
  try {
    const { name, email, password, specialization, bio, experience } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existing = await Therapist.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const therapist = new Therapist({
      name,
      email,
      password,
      specialization: specialization ? specialization.split(',').map(s => s.trim()) : [],
      bio,
      experience
    });
    await therapist.save();
    res.status(201).json({ message: 'Therapist created' });
  } catch (err) {
    console.error('Create therapist error:', err);
    res.status(500).json({ error: 'Unable to create therapist' });
  }
});

// Admin or therapist: Update therapist
router.put('/:id', auth, checkRole(['admin', 'therapist']), async (req, res) => {
  try {
    const therapist = await Therapist.findById(req.params.id);
    if (!therapist) return res.status(404).json({ message: 'Therapist not found' });
    if (req.user.role === 'therapist' && req.user._id.toString() !== therapist._id.toString()) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const updates = req.body;
    if (updates.specialization && typeof updates.specialization === 'string') {
      updates.specialization = updates.specialization.split(',').map(s => s.trim());
    }
    if (updates.password === '') delete updates.password;

    Object.assign(therapist, updates);
    await therapist.save();
    res.json({ message: 'Therapist updated' });
  } catch (err) {
    console.error('Update therapist error:', err);
    res.status(500).json({ error: 'Unable to update therapist' });
  }
});

// Admin: Delete therapist
router.delete('/:id', auth, checkRole(['admin']), async (req, res) => {
  try {
    await Therapist.findByIdAndDelete(req.params.id);
    res.json({ message: 'Therapist deleted' });
  } catch (err) {
    console.error('Delete therapist error:', err);
    res.status(500).json({ error: 'Unable to delete therapist' });
  }
});

module.exports = router;
