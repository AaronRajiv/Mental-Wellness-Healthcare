const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const ChatLog = require('../models/ChatLog');

// Chatbot history
router.get('/history', auth, async (req, res) => {
  try {
    const logs = await ChatLog.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    console.error('Chat history error:', err);
    res.status(500).json({ error: 'Unable to fetch chat history' });
  }
});

// Chatbot message route
router.post('/message', auth, async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const reply = 'This is a placeholder response. AI chatbot not connected in this phase.';

  try {
    await ChatLog.create({ userId: req.user._id, message, sender: 'user' });
    await ChatLog.create({ userId: req.user._id, message: reply, sender: 'bot' });
    res.json({ reply });
  } catch (err) {
    console.error('Chatbot post error:', err);
    res.status(500).json({ error: 'Unable to store message' });
  }
});

// Admin: get all chat logs
router.get('/logs', auth, checkRole(['admin']), async (req, res) => {
  try {
    const logs = await ChatLog.find().sort({ createdAt: -1 }).populate('userId', 'name email');
    res.json(logs);
  } catch (err) {
    console.error('Chat logs error:', err);
    res.status(500).json({ error: 'Unable to fetch chat logs' });
  }
});

// Admin: delete chat log
router.delete('/logs/:id', auth, checkRole(['admin']), async (req, res) => {
  try {
    await ChatLog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Chat log deleted' });
  } catch (err) {
    console.error('Delete chat log error:', err);
    res.status(500).json({ error: 'Unable to delete chat log' });
  }
});

module.exports = router;
