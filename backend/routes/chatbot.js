const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const ChatLog = require('../models/ChatLog');
const Escalation = require('../models/Escalation');
const Chatbot = require('../../chatbot-v2/ChatbotV2');

const chatbot = new Chatbot();
const sessionStore = new Map();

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

  try {
    const sessionKey = String(req.user._id);
    const previousSession = sessionStore.get(sessionKey) || {};
    const result = await chatbot.processMessage(message, previousSession);

    if (result.session) {
      sessionStore.set(sessionKey, result.session);
    }

    await ChatLog.create({ userId: req.user._id, message, sender: 'user' });
    await ChatLog.create({ userId: req.user._id, message: result.response, sender: 'bot' });

    if (result.requiresEscalation) {
      await Escalation.create({
        userId: req.user._id,
        triggerMessage: message,
        status: 'pending'
      });
    }

    res.json({
      reply: result.response,
      response: result.response,
      intent: result.intent,
      requiresEscalation: result.requiresEscalation
    });
  } catch (err) {
    console.error('Chatbot post error:', err);
    res.status(500).json({ error: 'Unable to process chatbot message' });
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
