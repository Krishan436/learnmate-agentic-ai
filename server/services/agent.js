'use strict';

/**
 * Agentic loop orchestrator for LearnMate.
 *
 * Stages:
 *  greeting    → collect name, surface domain picker
 *  domain      → detect/confirm domain choice
 *  assessment  → ask 2 skill questions, infer level
 *  roadmap     → ongoing coaching & progress guidance
 */

const sessionStore  = require('./sessionStore');
const graniteClient = require('./graniteClient');
const { COURSES, getDomain } = require('../data/courses');

// ─── Domain keyword map ───────────────────────────────────────────────────────
const DOMAIN_KEYWORDS = {
  frontend:     ['frontend', 'front end', 'html', 'css', 'javascript', 'react', 'next.js', 'nextjs', 'web dev', 'web development', 'vue', 'angular'],
  cybersecurity: ['cyber', 'security', 'hacking', 'ethical hack', 'pen test', 'pentest', 'soc', 'malware', 'infosec', 'network security'],
  uiux:         ['ui', 'ux', 'design', 'figma', 'user experience', 'user interface', 'ui/ux', 'uiux', 'prototype'],
  datascience:  ['data', 'machine learning', 'ml', 'ai', 'python', 'deep learning', 'nlp', 'data science', 'analytics'],
  cloud:        ['cloud', 'aws', 'azure', 'gcp', 'kubernetes', 'docker', 'devops', 'ibm cloud', 'terraform', 'sre'],
};

// ─── Level keywords ───────────────────────────────────────────────────────────
const ADVANCED_KEYWORDS   = ['advanced', 'expert', 'professional', 'years', 'senior', 'lead', 'architect'];
const INTERMEDIATE_KEYWORDS = ['intermediate', 'some experience', 'familiar', 'basic', 'worked with', 'used', 'built', 'created'];

// ─── Main process function ────────────────────────────────────────────────────
/**
 * Process a user message through the agentic loop.
 * @param {string} sessionId
 * @param {string} userMessage
 * @returns {Promise<{message: string, roadmap: object|null, progressSummary: object|null, onboardingStep: string}>}
 */
async function processMessage(sessionId, userMessage) {
  const session = sessionStore.getOrCreate(sessionId);
  const profile = session.profile;

  // Persist user message
  sessionStore.addMessage(sessionId, 'user', userMessage);

  let reply;
  let roadmap = session.roadmap;

  switch (profile.onboardingStep) {
    case 'greeting':
      reply = await handleGreeting(session, userMessage);
      break;
    case 'domain':
      reply = await handleDomain(session, userMessage);
      break;
    case 'assessment':
      reply = await handleAssessment(session, userMessage);
      break;
    case 'roadmap':
    default:
      reply = await handleRoadmap(session, userMessage);
      break;
  }

  // Persist assistant reply
  sessionStore.addMessage(sessionId, 'assistant', reply);

  // Refresh session in case roadmap was generated
  const updated = sessionStore.get(sessionId);
  roadmap = updated.roadmap;

  return {
    message:        reply,
    roadmap,
    progressSummary: computeProgress(updated),
    onboardingStep:  updated.profile.onboardingStep,
  };
}

// ─── Stage: greeting ──────────────────────────────────────────────────────────
async function handleGreeting(session, userMessage) {
  const { sessionId, profile } = session;

  // Try to detect name
  const nameMatch = userMessage.match(/(?:i['']?m|my name is|call me|i am)\s+([A-Z][a-z]+)/i);
  if (nameMatch) {
    sessionStore.update(sessionId, { profile: { name: nameMatch[1] } });
  }

  // Try to detect domain in the same message
  const detectedDomain = detectDomain(userMessage);
  if (detectedDomain) {
    sessionStore.update(sessionId, { profile: { domain: detectedDomain, onboardingStep: 'assessment' } });
    const domainLabel = COURSES[detectedDomain].label;
    const sysPrompt   = graniteClient.getSystemPrompt({ ...profile, domain: detectedDomain, onboardingStep: 'assessment' });
    return graniteClient.generate(sysPrompt, session.history, userMessage);
  }

  // Move to domain selection
  sessionStore.update(sessionId, { profile: { onboardingStep: 'domain' } });
  const sysPrompt = graniteClient.getSystemPrompt({ ...profile, onboardingStep: 'domain' });
  return graniteClient.generate(sysPrompt, session.history, userMessage);
}

// ─── Stage: domain ────────────────────────────────────────────────────────────
async function handleDomain(session, userMessage) {
  const { sessionId, profile } = session;

  const detectedDomain = detectDomain(userMessage);
  if (detectedDomain) {
    sessionStore.update(sessionId, { profile: { domain: detectedDomain, onboardingStep: 'assessment' } });
    const sysPrompt = graniteClient.getSystemPrompt({ ...profile, domain: detectedDomain, onboardingStep: 'assessment' });
    return graniteClient.generate(sysPrompt, session.history, userMessage);
  }

  // Could not detect domain — ask again
  const sysPrompt = graniteClient.getSystemPrompt(profile);
  return graniteClient.generate(sysPrompt, session.history,
    `${userMessage}\n[SYSTEM NOTE: User has not clearly chosen a domain yet. Remind them of the 5 options and ask them to pick one.]`);
}

// ─── Stage: assessment ────────────────────────────────────────────────────────
async function handleAssessment(session, userMessage) {
  const { sessionId, profile } = session;

  // Record answer
  profile.assessmentAnswers.push(userMessage);
  sessionStore.update(sessionId, { profile: { assessmentAnswers: profile.assessmentAnswers } });

  if (profile.assessmentAnswers.length >= 2) {
    // Infer level from answers
    const level = inferLevel(profile.assessmentAnswers.join(' '));
    const roadmap = buildRoadmap(profile.domain, level);
    sessionStore.update(sessionId, {
      profile:  { level, onboardingStep: 'roadmap' },
      roadmap,
    });

    const sysPrompt = graniteClient.getSystemPrompt({ ...profile, level, onboardingStep: 'roadmap' });
    return graniteClient.generate(sysPrompt, session.history, userMessage);
  }

  // Ask second assessment question
  const sysPrompt = graniteClient.getSystemPrompt(profile);
  return graniteClient.generate(sysPrompt, session.history, userMessage);
}

// ─── Stage: roadmap (ongoing coaching) ───────────────────────────────────────
async function handleRoadmap(session, userMessage) {
  const { sessionId, profile } = session;
  const lower = userMessage.toLowerCase();

  // Detect domain switch
  const newDomain = detectDomain(userMessage);
  if (newDomain && newDomain !== profile.domain && lower.includes('switch') ||
      (newDomain && lower.includes('instead')) ||
      (newDomain && lower.includes('change to'))) {
    sessionStore.update(sessionId, {
      profile: {
        domain: newDomain,
        level: null,
        onboardingStep: 'assessment',
        assessmentAnswers: [],
      },
      roadmap: null,
    });
    const sysPrompt = graniteClient.getSystemPrompt({ ...profile, domain: newDomain, onboardingStep: 'assessment' });
    return graniteClient.generate(sysPrompt, session.history,
      `I want to switch to ${COURSES[newDomain].label}.`);
  }

  const sysPrompt = graniteClient.getSystemPrompt(profile);
  return graniteClient.generate(sysPrompt, session.history, userMessage);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function detectDomain(text) {
  const lower = text.toLowerCase();
  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) return domain;
  }
  return null;
}

function inferLevel(text) {
  const lower = text.toLowerCase();
  if (ADVANCED_KEYWORDS.some(kw => lower.includes(kw))) return 'advanced';
  if (INTERMEDIATE_KEYWORDS.some(kw => lower.includes(kw))) return 'intermediate';
  return 'beginner';
}

/**
 * Build the full roadmap object for a domain + level.
 * Phases earlier than the student's level are marked as unlocked but lower priority.
 */
function buildRoadmap(domainId, level) {
  const domain = getDomain(domainId);
  if (!domain) return null;

  const phaseOrder = ['beginner', 'intermediate', 'advanced'];
  const startIdx   = phaseOrder.indexOf(level);

  const phases = phaseOrder.map((phase, idx) => ({
    phase,
    label:    phase.charAt(0).toUpperCase() + phase.slice(1),
    courses:  domain.phases[phase].map(c => ({ ...c, completed: false })),
    priority: idx >= startIdx ? 'active' : 'review',
  }));

  return {
    domainId,
    domainLabel: domain.label,
    domainIcon:  domain.icon,
    level,
    phases,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Compute progress summary from session.
 */
function computeProgress(session) {
  if (!session.roadmap) return null;

  const completed = session.completedCourses;
  const summary   = { total: 0, completedCount: 0, phases: {} };

  for (const phase of session.roadmap.phases) {
    const total    = phase.courses.length;
    const done     = phase.courses.filter(c => completed.has(c.id)).length;
    summary.phases[phase.phase] = { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
    summary.total         += total;
    summary.completedCount += done;
  }
  summary.overallPct = summary.total
    ? Math.round((summary.completedCount / summary.total) * 100)
    : 0;

  return summary;
}

/**
 * Manually trigger roadmap generation (used by roadmap route).
 */
function generateRoadmap(sessionId, domainId, level) {
  const session = sessionStore.getOrCreate(sessionId);
  const roadmap = buildRoadmap(domainId, level);
  sessionStore.update(sessionId, {
    profile: { domain: domainId, level, onboardingStep: 'roadmap' },
    roadmap,
  });
  return roadmap;
}

// ─── Initial greeting ─────────────────────────────────────────────────────────
async function startSession(sessionId) {
  const session = sessionStore.getOrCreate(sessionId);
  const sysPrompt = graniteClient.getSystemPrompt(session.profile);
  const greeting = await graniteClient.generate(
    sysPrompt,
    [],
    'Hello! I am ready to start learning.',
  );
  sessionStore.addMessage(sessionId, 'assistant', greeting);
  return { message: greeting, onboardingStep: session.profile.onboardingStep };
}

module.exports = { processMessage, startSession, generateRoadmap, computeProgress, buildRoadmap };
