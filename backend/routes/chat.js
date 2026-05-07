const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Message = require('../models/Message');

// Get conversation between user and therapist
router.get('/conversation', auth, async (req, res) => {
  try {
    const { userId, therapistId } = req.query;

    if (!userId || !therapistId) {
      return res.status(400).json({ error: 'userId and therapistId are required' });
    }

    const messages = await Message.find({
      $or: [
        { senderId: userId, receiverId: therapistId },
        { senderId: therapistId, receiverId: userId }
      ]
    }).sort({ timestamp: 1 });

    const formattedMessages = messages.map(msg => ({
      sender: { id: msg.senderId.toString(), role: msg.senderRole },
      receiver: { id: msg.receiverId.toString(), role: msg.receiverRole },
      message: msg.message,
      timestamp: msg.timestamp
    }));

    res.json(formattedMessages);
  } catch (err) {
    console.error('Fetch conversation error:', err);
    res.status(500).json({ error: 'Unable to fetch conversation' });
  }
});

module.exports = router;
