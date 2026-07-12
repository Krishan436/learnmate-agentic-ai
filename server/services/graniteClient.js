'use strict';

/**
 * IBM Granite / watsonx.ai integration client.
 *
 * Uses the watsonx.ai Text Generation REST API.
 * Falls back to a deterministic demo mode when credentials are absent.
 */

require('dotenv').config();
const fetch = require('node-fetch');

const WATSONX_API_KEY   = process.env.WATSONX_API_KEY   || '';
const WATSONX_PROJECT_ID = process.env.WATSONX_PROJECT_ID || '';
const WATSONX_URL       = process.env.WATSONX_URL        || 'https://us-south.ml.cloud.ibm.com';
const GRANITE_MODEL_ID  = process.env.GRANITE_MODEL_ID   || 'ibm/granite-13b-chat-v2';

const DEMO_MODE = !WATSONX_API_KEY || !WATSONX_PROJECT_ID;

if (DEMO_MODE) {
  console.warn('[graniteClient] No IBM credentials found → running in DEMO MODE');
}

// ─── IAM token cache ────────────────────────────────────────────────────────
let _iamToken     = null;
let _iamExpiresAt = 0;

async function getIAMToken() {
  if (_iamToken && Date.now() < _iamExpiresAt - 60_000) return _iamToken;

  const res = await fetch('https://iam.cloud.ibm.com/identity/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=${WATSONX_API_KEY}`,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`IAM token error ${res.status}: ${text}`);
  }

  const data = await res.json();
  _iamToken     = data.access_token;
  _iamExpiresAt = Date.now() + data.expires_in * 1000;
  return _iamToken;
}

// ─── Core generation function ────────────────────────────────────────────────
/**
 * @param {string} systemPrompt
 * @param {Array<{role:string, content:string}>} history
 * @param {string} userMessage
 * @param {object} [params]
 * @returns {Promise<string>}
 */
async function generate(systemPrompt, history, userMessage, params = {}) {
  if (DEMO_MODE) {
    return demoResponse(systemPrompt, history, userMessage);
  }

  // Build Granite-compatible chat prompt
  const prompt = buildPrompt(systemPrompt, history, userMessage);

  try {
    const token = await getIAMToken();
    const url   = `${WATSONX_URL}/ml/v1/text/generation?version=2023-05-29`;

    const body = {
      model_id:   GRANITE_MODEL_ID,
      input:      prompt,
      parameters: {
        decoding_method: params.decoding_method || 'greedy',
        max_new_tokens:  params.max_new_tokens  || 400,
        temperature:     params.temperature     || 0.7,
        top_p:           params.top_p           || 0.9,
        repetition_penalty: 1.1,
      },
      project_id: WATSONX_PROJECT_ID,
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      console.warn(`[graniteClient] API error ${res.status} — falling back to demo mode. Details: ${text}`);
      return demoResponse(systemPrompt, history, userMessage);
    }

    const data = await res.json();
    const generated = (data.results?.[0]?.generated_text || '').trim();
    if (!generated) {
      console.warn('[graniteClient] Empty response from API — falling back to demo mode.');
      return demoResponse(systemPrompt, history, userMessage);
    }
    return generated;

  } catch (err) {
    console.warn(`[graniteClient] Request failed — falling back to demo mode. Error: ${err.message}`);
    return demoResponse(systemPrompt, history, userMessage);
  }
}

// ─── Prompt builder (Granite chat format) ────────────────────────────────────
function buildPrompt(systemPrompt, history, userMessage) {
  let prompt = `<|system|>\n${systemPrompt}\n<|assistant|>\n`;

  for (const msg of history.slice(-10)) {
    if (msg.role === 'user') {
      prompt += `<|user|>\n${msg.content}\n<|assistant|>\n`;
    } else if (msg.role === 'assistant') {
      prompt += `${msg.content}\n<|user|>\n`;
    }
  }
  // close with the new user turn
  prompt += `<|user|>\n${userMessage}\n<|assistant|>\n`;
  return prompt;
}

// ─── System prompts ───────────────────────────────────────────────────────────
function getSystemPrompt(profile) {
  const domainLabel = profile.domain
    ? `The student is learning **${profile.domain}** at a **${profile.level || 'beginner'}** level.`
    : 'The student has not chosen a domain yet.';

  return `You are LearnMate, a friendly, encouraging, and expert AI learning coach built by IBM using Granite.
Your mission: guide students through personalised learning journeys in technology.

STUDENT CONTEXT:
- Name: ${profile.name || 'Unknown'}
- ${domainLabel}
- Onboarding step: ${profile.onboardingStep}

RULES:
1. Be warm, concise, and encouraging. Use plain language.
2. When assessing level, ask ONE targeted technical question at a time.
3. Never fabricate course names. The system provides real curated courses.
4. Keep responses under 200 words unless explaining a roadmap.
5. If the student seems discouraged, motivate them first, then advise.
6. Always end with a clear next action or question.`;
}

// ─── Demo mode responses ──────────────────────────────────────────────────────
const DEMO_BANK = {
  greeting: [
    "Hi there! 👋 I'm **LearnMate**, your personal AI learning coach. I'm here to help you build a custom course roadmap tailored just for you!\n\nWhat's your name, and what area of tech are you most excited to explore? You can choose from:\n• 💻 Frontend Development\n• 🔒 Cybersecurity\n• 🎨 UI/UX Design\n• 📊 Data Science\n• ☁️ Cloud Computing",
  ],
  domain: [
    "Excellent choice! That's a fantastic field with incredible career opportunities. Before I build your roadmap, I'd like to quickly gauge where you are today.\n\nHave you worked with any tools or languages in this domain before? Even a little? Tell me what you know, and I'll tailor the perfect starting point for you.",
  ],
  assessment: [
    "Great, thank you for sharing that! Based on what you've told me, let me ask one more question to nail down the right level for you.\n\nCan you describe how comfortable you feel debugging a problem in this domain — do you tend to search for solutions, or do you have a systematic approach?",
    "That tells me a lot! You clearly have some solid foundations. I'm now going to generate your personalised roadmap — this will be broken into three progressive phases so you always have a clear next step. Ready? 🚀",
  ],
  roadmap: [
    "Here's your personalised learning roadmap! 🎉 I've structured it into three phases that gradually build your skills from the ground up.\n\nStart with the **Beginner** phase to solidify your foundations, move to **Intermediate** when you feel confident, and tackle **Advanced** to become job-ready.\n\nMark courses as complete as you go — I'll adapt your path based on your progress! Which course would you like to start with?",
    "You're making fantastic progress! 🌟 Keep marking courses as you complete them and I'll continue coaching you.\n\nRemember: consistency beats intensity. Even 30 minutes a day will get you to your goal. What questions do you have about any of the courses?",
    "That's a great question! The courses in your roadmap are carefully curated from the best platforms. I recommend following the order within each phase, but feel free to explore based on what excites you most.\n\nIs there a specific skill or technology you want to prioritise first?",
  ],
};

let demoCounters = {};

function demoResponse(systemPrompt, history, userMessage) {
  // Extract onboarding step from system prompt
  const stepMatch = systemPrompt.match(/Onboarding step: (\w+)/);
  const step = stepMatch ? stepMatch[1] : 'roadmap';

  const bank  = DEMO_BANK[step] || DEMO_BANK.roadmap;
  const idx   = (demoCounters[step] || 0) % bank.length;
  demoCounters[step] = idx + 1;

  return Promise.resolve(bank[idx]);
}

module.exports = { generate, getSystemPrompt, DEMO_MODE };
