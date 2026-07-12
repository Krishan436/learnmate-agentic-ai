/* ══════════════════════════════════════════════════════════════════════════════
   LearnMate — Frontend Application Logic
   ══════════════════════════════════════════════════════════════════════════════ */

'use strict';

// ─── State ────────────────────────────────────────────────────────────────────
const state = {
  sessionId:     null,
  currentView:   'chat',
  roadmap:       null,
  progress:      null,
  profile:       {},
  chatReady:     false,
};

// ─── DOM refs ──────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const chatMessages = $('chat-messages');
const chatInput    = $('chat-input');
const btnSend      = $('btn-send');
const chatTyping   = $('chat-typing');
const statusDot    = $('status-dot');
const statusText   = $('status-text');

// ─── Init ──────────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
  bindNav();
  bindChatControls();
  bindDomainChips();
  await healthCheck();
  renderExplore();
});

// ─── Navigation ───────────────────────────────────────────────────────────────
function bindNav() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
}

window.switchView = function (viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewId));
  const el = document.getElementById(`view-${viewId}`);
  if (el) el.classList.add('active');
  state.currentView = viewId;

  if (viewId === 'roadmap')  renderRoadmap();
  if (viewId === 'progress') renderProgressView();
};

// ─── Health check & status ────────────────────────────────────────────────────
async function healthCheck() {
  try {
    const res  = await fetch('/api/health');
    const data = await res.json();
    if (data.status === 'ok') {
      setStatus('online', data.demo_mode ? 'Demo Mode' : 'IBM Granite');
    }
  } catch {
    setStatus('error', 'Server offline');
  }
}

function setStatus(cls, text) {
  statusDot.className  = `status-dot ${cls}`;
  statusText.textContent = text;
}

// ─── Chat controls ────────────────────────────────────────────────────────────
function bindChatControls() {
  $('btn-start-chat').addEventListener('click', startChat);

  btnSend.addEventListener('click', sendMessage);
  chatInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
  chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 140) + 'px';
    btnSend.disabled = !chatInput.value.trim();
  });
}

async function startChat() {
  // Prevent concurrent starts
  if (state._starting) return;
  state._starting = true;

  // Clear welcome screen
  chatMessages.innerHTML = '';
  chatInput.disabled = false;
  btnSend.disabled   = true;

  try {
    const res  = await fetch('/api/chat/start', { method: 'POST' });
    const data = await res.json();
    state.sessionId = data.sessionId;
    state.chatReady = true;
    appendBotMessage(data.message);
  } catch (err) {
    appendBotMessage('⚠️ Could not connect to the server. Make sure LearnMate is running and refresh the page.');
  } finally {
    state._starting = false;
  }
}

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text || !state.chatReady) return;

  appendUserMessage(text);
  chatInput.value   = '';
  chatInput.style.height = 'auto';
  btnSend.disabled  = true;
  showTyping(true);

  try {
    const res  = await fetch('/api/chat/message', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ sessionId: state.sessionId, message: text }),
    });
    const data = await res.json();
    showTyping(false);

    if (data.error) {
      appendBotMessage(`⚠️ Error: ${data.error}`);
      return;
    }

    appendBotMessage(data.message);
    state.roadmap  = data.roadmap  || state.roadmap;
    state.progress = data.progressSummary || state.progress;

    // Update sidebar whenever we have profile info
    if (data.onboardingStep) {
      await refreshProfile();
    }

    // Auto-switch to roadmap view once it's generated
    if (data.roadmap && !state._roadmapShown) {
      state._roadmapShown = true;
      setTimeout(() => {
        appendBotMessage('Your roadmap is ready! 🗺 Click the **Roadmap** tab above to explore it.');
      }, 600);
    }

    updateProgressRing(state.progress);

  } catch (err) {
    showTyping(false);
    appendBotMessage('⚠️ Network error. Please check the server and try again.');
  }
}

// ─── Message rendering ────────────────────────────────────────────────────────
function appendBotMessage(text) {
  const div = document.createElement('div');
  div.className = 'msg bot';
  div.innerHTML = `
    <div class="msg-avatar">🎓</div>
    <div class="msg-bubble">${parseMarkdown(text)}</div>
  `;
  chatMessages.appendChild(div);
  scrollToBottom();
}

function appendUserMessage(text) {
  const div = document.createElement('div');
  div.className = 'msg user';
  div.innerHTML = `
    <div class="msg-avatar">🙋</div>
    <div class="msg-bubble">${escapeHtml(text)}</div>
  `;
  chatMessages.appendChild(div);
  scrollToBottom();
}

function showTyping(visible) {
  chatTyping.hidden = !visible;
  if (visible) scrollToBottom();
}

function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ─── Domain quick-pick chips ──────────────────────────────────────────────────
function bindDomainChips() {
  document.querySelectorAll('.domain-chip').forEach(chip => {
    chip.addEventListener('click', async () => {
      const domainLabels = {
        frontend:      'Frontend Development',
        cybersecurity: 'Cybersecurity',
        uiux:          'UI/UX Design',
        datascience:   'Data Science',
        cloud:         'Cloud Computing',
      };
      const label = domainLabels[chip.dataset.domain];

      if (!state.chatReady && !state._starting) {
        await startChat();
      } else if (state._starting) {
        // Wait for an in-progress startChat to finish
        while (state._starting) await delay(100);
      }

      // Inject as if user typed it
      chatInput.value = `I want to learn ${label}`;
      await sendMessage();
    });
  });
}

// ─── Profile sidebar ──────────────────────────────────────────────────────────
async function refreshProfile() {
  if (!state.sessionId) return;
  try {
    const res  = await fetch(`/api/chat/history/${state.sessionId}`);
    const data = await res.json();
    state.profile = data.profile || {};
    renderProfileCard(state.profile);
  } catch {}
}

function renderProfileCard(profile) {
  const domainIcons = { frontend: '💻', cybersecurity: '🔒', uiux: '🎨', datascience: '📊', cloud: '☁️' };
  const domainLabels = {
    frontend: 'Frontend Dev', cybersecurity: 'Cybersecurity',
    uiux: 'UI/UX Design', datascience: 'Data Science', cloud: 'Cloud Computing',
  };

  $('profile-name').textContent   = profile.name ? `Hi, ${profile.name}!` : 'Welcome!';
  $('profile-domain').textContent = profile.domain ? domainLabels[profile.domain] : 'Choose your path';
  $('profile-level').textContent  = profile.level ? `Level: ${capitalize(profile.level)}` : '';
  $('profile-avatar').textContent = profile.domain ? domainIcons[profile.domain] : '🎓';
}

// ─── Progress ring ────────────────────────────────────────────────────────────
function updateProgressRing(progress) {
  if (!progress) return;
  const pct  = progress.overallPct || 0;
  const circ = 213.63; // 2π × 34
  const fill = $('ring-fill');
  fill.style.strokeDashoffset = circ - (circ * pct / 100);
  $('ring-pct').textContent   = `${pct}%`;

  // Phase bars
  const phaseBars = $('phase-bars');
  phaseBars.innerHTML = '';
  for (const [phase, data] of Object.entries(progress.phases || {})) {
    const row = document.createElement('div');
    row.className = 'phase-bar-row';
    row.innerHTML = `
      <div class="phase-bar-label">
        <span>${capitalize(phase)}</span>
        <span>${data.done}/${data.total}</span>
      </div>
      <div class="phase-bar-track">
        <div class="phase-bar-fill ${phase}" style="width:${data.pct}%"></div>
      </div>
    `;
    phaseBars.appendChild(row);
  }
}

// ─── Roadmap rendering ────────────────────────────────────────────────────────
async function renderRoadmap() {
  const container = $('roadmap-container');
  if (!state.sessionId) {
    showEmptyRoadmap(container);
    return;
  }

  try {
    const res  = await fetch(`/api/roadmap/${state.sessionId}`);
    const data = await res.json();

    if (!data.roadmap) {
      showEmptyRoadmap(container);
      return;
    }

    const rm = data.roadmap;
    state.roadmap = rm;
    $('roadmap-subtitle').textContent = `${rm.domainLabel} — ${capitalize(rm.level)} start`;

    container.innerHTML = `
      <div class="roadmap-domain-header">
        <div class="roadmap-domain-icon">${rm.domainIcon}</div>
        <div>
          <div class="roadmap-domain-title">${rm.domainLabel}</div>
          <span class="roadmap-domain-level level-badge ${rm.level}">${capitalize(rm.level)} entry point</span>
        </div>
      </div>
      <div class="roadmap-phases" id="roadmap-phases"></div>
    `;

    const phasesEl = $('roadmap-phases');
    for (const phase of rm.phases) {
      const total = phase.courses.length;
      const done  = phase.courses.filter(c => c.completed).length;
      const pct   = total ? Math.round((done / total) * 100) : 0;

      const block = document.createElement('div');
      block.className = 'phase-block';
      block.innerHTML = `
        <div class="phase-header">
          <div class="phase-dot ${phase.phase}"></div>
          <div class="phase-title">${phase.label} Phase</div>
          <div class="phase-progress-pill">${done}/${total} · ${pct}%</div>
        </div>
        <div class="course-grid" id="grid-${phase.phase}"></div>
      `;
      phasesEl.appendChild(block);

      const grid = document.getElementById(`grid-${phase.phase}`);
      for (const course of phase.courses) {
        grid.appendChild(buildCourseCard(course));
      }
    }

    // Fetch and sync progress
    const progRes  = await fetch(`/api/progress/${state.sessionId}`);
    const progData = await progRes.json();
    if (progData.progress) {
      state.progress = progData.progress;
      updateProgressRing(progData.progress);
    }

  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>⚠️ Failed to load roadmap.</p></div>`;
  }
}

function buildCourseCard(course) {
  const card = document.createElement('div');
  card.className = `course-card${course.completed ? ' completed' : ''}`;
  card.dataset.courseId = course.id;

  card.innerHTML = `
    <div class="course-card-top">
      <div class="course-title">${escapeHtml(course.title)}</div>
      <button class="course-check" title="Mark complete">${course.completed ? '✓' : ''}</button>
    </div>
    <div class="course-meta">
      <span class="course-provider">${escapeHtml(course.provider)}</span>
      <span class="course-meta-sep">·</span>
      <span class="course-duration">⏱ ${escapeHtml(course.duration)}</span>
    </div>
    <div class="course-skills">
      ${course.skills.map(s => `<span class="skill-tag">${escapeHtml(s)}</span>`).join('')}
    </div>
    <a class="course-link" href="${course.url}" target="_blank" rel="noopener">
      Open course ↗
    </a>
  `;

  card.querySelector('.course-check').addEventListener('click', async () => {
    await toggleCourseCompletion(course.id, card);
  });

  return card;
}

async function toggleCourseCompletion(courseId, cardEl) {
  if (!state.sessionId) return;
  const isCompleted = cardEl.classList.contains('completed');
  const endpoint    = isCompleted ? '/api/progress/uncomplete' : '/api/progress/complete';

  try {
    const res  = await fetch(endpoint, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ sessionId: state.sessionId, courseId }),
    });
    const data = await res.json();

    if (isCompleted) {
      cardEl.classList.remove('completed');
      cardEl.querySelector('.course-check').textContent = '';
    } else {
      cardEl.classList.add('completed');
      cardEl.querySelector('.course-check').textContent = '✓';
    }

    state.progress = data.progress;
    updateProgressRing(data.progress);
    // Refresh phase pill
    renderRoadmap();
  } catch {}
}

function showEmptyRoadmap(container) {
  $('roadmap-subtitle').textContent = 'Complete your chat assessment to generate your roadmap.';
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">🗺</div>
      <h3>No roadmap yet</h3>
      <p>Chat with LearnMate to get your personalised roadmap.</p>
      <button class="btn-primary" onclick="switchView('chat')">Go to Chat →</button>
    </div>
  `;
}

// ─── Progress view ────────────────────────────────────────────────────────────
async function renderProgressView() {
  const container = $('progress-container');
  if (!state.sessionId || !state.roadmap) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📈</div>
        <h3>No progress yet</h3>
        <p>Complete courses in your roadmap to track progress here.</p>
        <button class="btn-primary" onclick="switchView('roadmap')">View Roadmap →</button>
      </div>
    `;
    return;
  }

  try {
    const res  = await fetch(`/api/progress/${state.sessionId}`);
    const data = await res.json();
    const prog = data.progress || {};
    const completed = data.completedCourses || [];

    const phases = prog.phases || {};
    const stats  = Object.values(phases);
    const total  = prog.total || 0;
    const done   = prog.completedCount || 0;

    container.innerHTML = `
      <div class="progress-stats-grid">
        <div class="stat-card">
          <div class="stat-value accent">${prog.overallPct || 0}%</div>
          <div class="stat-label">Overall Completion</div>
        </div>
        <div class="stat-card">
          <div class="stat-value green">${done}</div>
          <div class="stat-label">Courses Completed</div>
        </div>
        <div class="stat-card">
          <div class="stat-value purple">${total - done}</div>
          <div class="stat-label">Courses Remaining</div>
        </div>
        ${Object.entries(phases).map(([phase, d]) => `
          <div class="stat-card">
            <div class="stat-value">${d.pct}%</div>
            <div class="stat-label">${capitalize(phase)} Phase</div>
          </div>
        `).join('')}
      </div>
      <div class="completed-courses-section">
        <h3>✅ Completed Courses (${completed.length})</h3>
        <div class="completed-list" id="completed-list"></div>
      </div>
    `;

    const list = $('completed-list');
    if (completed.length === 0) {
      list.innerHTML = `<p class="text-muted" style="padding:1rem 0">No courses completed yet. Start your roadmap!</p>`;
    } else {
      for (const course of completed) {
        const item = document.createElement('div');
        item.className = 'completed-item';
        item.innerHTML = `
          <span class="completed-check">✓</span>
          <span class="completed-name">${escapeHtml(course.title)}</span>
          <span class="completed-phase">${capitalize(course.phase)}</span>
        `;
        list.appendChild(item);
      }
    }
  } catch {
    container.innerHTML = `<div class="empty-state"><p>⚠️ Failed to load progress.</p></div>`;
  }
}

// ─── Explore rendering ────────────────────────────────────────────────────────
async function renderExplore() {
  try {
    const res   = await fetch('/api/roadmap/domains');
    const data  = await res.json();
    const grid  = $('explore-grid');
    grid.innerHTML = '';

    const courseCounts = { frontend: 9, cybersecurity: 9, uiux: 9, datascience: 9, cloud: 9 };

    for (const domain of data.domains) {
      const card = document.createElement('div');
      card.className = 'explore-card';
      card.innerHTML = `
        <div class="explore-card-icon">${domain.icon}</div>
        <div class="explore-card-title">${escapeHtml(domain.label)}</div>
        <div class="explore-card-desc">${escapeHtml(domain.description)}</div>
        <div class="explore-card-footer">
          <span class="explore-card-count">${courseCounts[domain.id] || 0} curated courses · 3 phases</span>
          <button class="btn-outline" data-domain="${domain.id}">Start Learning</button>
        </div>
      `;
      card.querySelector('.btn-outline').addEventListener('click', async () => {
        switchView('chat');
        await delay(100); // allow view transition to render
        if (!state.chatReady && !state._starting) {
          await startChat();
        } else if (state._starting) {
          while (state._starting) await delay(100);
        }
        chatInput.value = `I want to learn ${domain.label}`;
        await sendMessage();
      });
      grid.appendChild(card);
    }
  } catch {}
}

// ─── Utilities ────────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseMarkdown(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Code
    .replace(/`(.+?)`/g, '<code>$1</code>')
    // Unordered list
    .replace(/^[•\-\*] (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    // Line breaks
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}
