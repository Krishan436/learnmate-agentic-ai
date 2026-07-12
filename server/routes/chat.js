'use strict';

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const agent       = require('../services/agent');
const sessionStore = require('../services/sessionStore');

const router = express.Router();

/**
 * POST /api/chat/start
 * Start a new session and receive the opening greeting.
 */
router.post('/start', async (req, res) => {
  try {
    const sessionId = uuidv4();
    const result    = await agent.startSession(sessionId);
    res.json({ sessionId, ...result });
  } catch (err) {
    console.error('[chat/start]', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/chat/message
 * Body: { sessionId, message }
 */
router.post('/message', async (req, res) => {
  const { sessionId, message } = req.body;
  if (!sessionId || !message) {
    return res.status(400).json({ error: 'sessionId and message are required' });
  }
  try {
    const result = await agent.processMessage(sessionId, message.trim());
    res.json(result);
  } catch (err) {
    console.error('[chat/message]', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/chat/history/:sessionId
 */
router.get('/history/:sessionId', (req, res) => {
  const session = sessionStore.get(req.params.sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json({ history: session.history, profile: session.profile });
});

module.exports = router;
