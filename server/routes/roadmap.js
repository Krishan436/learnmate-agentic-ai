'use strict';

const express = require('express');
const { getAllDomains, getDomain } = require('../data/courses');
const sessionStore = require('../services/sessionStore');
const agent        = require('../services/agent');

const router = express.Router();

/**
 * GET /api/roadmap/domains
 * List all available learning domains.
 */
router.get('/domains', (req, res) => {
  res.json({ domains: getAllDomains() });
});

/**
 * GET /api/roadmap/:sessionId
 * Get the current roadmap for a session (with completion status injected).
 */
router.get('/:sessionId', (req, res) => {
  const session = sessionStore.get(req.params.sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  if (!session.roadmap) return res.json({ roadmap: null });

  // Inject completion flags
  const completed = session.completedCourses;
  const roadmap   = JSON.parse(JSON.stringify(session.roadmap)); // deep clone
  for (const phase of roadmap.phases) {
    for (const course of phase.courses) {
      course.completed = completed.has(course.id);
    }
  }

  res.json({ roadmap, profile: session.profile });
});

/**
 * POST /api/roadmap/generate
 * Body: { sessionId, domain, level }
 * Manually generate or regenerate a roadmap.
 */
router.post('/generate', (req, res) => {
  const { sessionId, domain, level } = req.body;
  if (!sessionId || !domain || !level) {
    return res.status(400).json({ error: 'sessionId, domain, and level are required' });
  }
  const validDomains = ['frontend', 'cybersecurity', 'uiux', 'datascience', 'cloud'];
  const validLevels  = ['beginner', 'intermediate', 'advanced'];
  if (!validDomains.includes(domain)) return res.status(400).json({ error: 'Invalid domain' });
  if (!validLevels.includes(level))   return res.status(400).json({ error: 'Invalid level' });

  const roadmap = agent.generateRoadmap(sessionId, domain, level);
  res.json({ roadmap });
});

module.exports = router;
