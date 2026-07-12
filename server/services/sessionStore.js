'use strict';

/**
 * In-memory session store.
 * In production this would be backed by Redis.
 *
 * Session shape:
 * {
 *   sessionId: string,
 *   createdAt: Date,
 *   updatedAt: Date,
 *   profile: {
 *     name: string | null,
 *     domain: string | null,        // e.g. 'frontend'
 *     level: 'beginner'|'intermediate'|'advanced'|null,
 *     onboardingStep: 'greeting'|'domain'|'assessment'|'roadmap',
 *     assessmentAnswers: string[],
 *   },
 *   roadmap: object | null,          // generated roadmap
 *   completedCourses: Set<string>,   // course ids
 *   history: Array<{role, content}>, // conversation history
 * }
 */

const sessions = new Map();

/** Create or retrieve a session. */
function getOrCreate(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      sessionId,
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        name: null,
        domain: null,
        level: null,
        onboardingStep: 'greeting',
        assessmentAnswers: [],
      },
      roadmap: null,
      completedCourses: new Set(),
      history: [],
    });
  }
  return sessions.get(sessionId);
}

function get(sessionId) {
  return sessions.get(sessionId) || null;
}

function update(sessionId, updates) {
  const session = getOrCreate(sessionId);
  if (updates.profile) {
    Object.assign(session.profile, updates.profile);
  }
  if (updates.roadmap !== undefined) {
    session.roadmap = updates.roadmap;
  }
  if (updates.completedCourses !== undefined) {
    session.completedCourses = updates.completedCourses;
  }
  session.updatedAt = new Date();
  return session;
}

function addMessage(sessionId, role, content) {
  const session = getOrCreate(sessionId);
  session.history.push({ role, content });
  session.updatedAt = new Date();
  // Keep a rolling window of last 40 messages to avoid huge prompts
  if (session.history.length > 40) {
    session.history = session.history.slice(session.history.length - 40);
  }
}

function markCourseComplete(sessionId, courseId) {
  const session = getOrCreate(sessionId);
  session.completedCourses.add(courseId);
  session.updatedAt = new Date();
}

function unmarkCourseComplete(sessionId, courseId) {
  const session = getOrCreate(sessionId);
  session.completedCourses.delete(courseId);
  session.updatedAt = new Date();
}

function destroy(sessionId) {
  sessions.delete(sessionId);
}

function all() {
  return [...sessions.values()];
}

module.exports = {
  getOrCreate,
  get,
  update,
  addMessage,
  markCourseComplete,
  unmarkCourseComplete,
  destroy,
  all,
};
