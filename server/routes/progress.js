'use strict';

const express = require('express');
const sessionStore = require('../services/sessionStore');
const { computeProgress } = require('../services/agent');

const router = express.Router();

/**
 * POST /api/progress/complete
 * Body: { sessionId, courseId }
 */
router.post('/complete', (req, res) => {
  const { sessionId, courseId } = req.body;
  if (!sessionId || !courseId) {
    return res.status(400).json({ error: 'sessionId and courseId are required' });
  }
  const session = sessionStore.get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  sessionStore.markCourseComplete(sessionId, courseId);
  const updated = sessionStore.get(sessionId);
  res.json({ success: true, progress: computeProgress(updated) });
});

/**
 * POST /api/progress/uncomplete
 * Body: { sessionId, courseId }
 */
router.post('/uncomplete', (req, res) => {
  const { sessionId, courseId } = req.body;
  if (!sessionId || !courseId) {
    return res.status(400).json({ error: 'sessionId and courseId are required' });
  }
  const session = sessionStore.get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  sessionStore.unmarkCourseComplete(sessionId, courseId);
  const updated = sessionStore.get(sessionId);
  res.json({ success: true, progress: computeProgress(updated) });
});

/**
 * GET /api/progress/:sessionId
 */
router.get('/:sessionId', (req, res) => {
  const session = sessionStore.get(req.params.sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const progress = computeProgress(session);
  const completedIds = [...session.completedCourses];

  // Build completed course list with metadata
  const completedCourses = [];
  if (session.roadmap) {
    for (const phase of session.roadmap.phases) {
      for (const course of phase.courses) {
        if (session.completedCourses.has(course.id)) {
          completedCourses.push({ ...course, phase: phase.phase });
        }
      }
    }
  }

  res.json({ progress, completedCourses });
});

module.exports = router;
