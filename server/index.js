'use strict';

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const chatRoute     = require('./routes/chat');
const roadmapRoute  = require('./routes/roadmap');
const progressRoute = require('./routes/progress');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// ─── API routes ───────────────────────────────────────────────────────────────
app.use('/api/chat',     chatRoute);
app.use('/api/roadmap',  roadmapRoute);
app.use('/api/progress', progressRoute);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status:    'ok',
    service:   'LearnMate AI',
    version:   '1.0.0',
    timestamp: new Date().toISOString(),
    demo_mode: !process.env.WATSONX_API_KEY || !process.env.WATSONX_PROJECT_ID,
  });
});

// ─── SPA fallback ─────────────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// ─── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎓 LearnMate AI — running at http://localhost:${PORT}`);
  console.log(`   Mode: ${(!process.env.WATSONX_API_KEY) ? '⚠️  DEMO (no IBM credentials)' : '✅  IBM Granite (watsonx.ai)'}`);
  console.log(`   Press Ctrl+C to stop.\n`);
});

module.exports = app;
