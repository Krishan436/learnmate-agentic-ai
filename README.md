# 🎓 LearnMate — Agentic AI for Personalized Course Pathways

> **IBM Hackathon — Problem Statement #12**  
> An AI-powered learning coach that dynamically builds personalized course roadmaps using **IBM Granite** via **IBM watsonx.ai**.

---

## 🚀 Overview

LearnMate is an agentic AI coach that:
1. **Converses** with students to understand their interests and goals
2. **Assesses** their current skill level through targeted questions
3. **Generates** a dynamic, personalized course roadmap
4. **Tracks** progress as courses are completed
5. **Adapts** recommendations based on feedback and advancement

### Supported Learning Domains
| Domain | Description |
|--------|-------------|
| 💻 Frontend Development | HTML, CSS, JavaScript, React, Next.js, TypeScript |
| 🔒 Cybersecurity | Ethical Hacking, Pen Testing, SOC, Malware Analysis |
| 🎨 UI/UX Design | Figma, User Research, Design Systems, Accessibility |
| 📊 Data Science | Python, ML, Deep Learning, Data Visualization |
| ☁️ Cloud Computing | IBM Cloud, Docker, Kubernetes, IBM Watson/Granite |

---

## 🏗 Architecture

```
learnmate-ai/
├── server/
│   ├── index.js                  # Express server entry point
│   ├── routes/
│   │   ├── chat.js               # Conversational agent API
│   │   ├── roadmap.js            # Roadmap generation & retrieval
│   │   └── progress.js           # Progress tracking API
│   ├── services/
│   │   ├── graniteClient.js      # IBM Granite / watsonx.ai integration
│   │   ├── agent.js              # Agentic loop orchestrator
│   │   └── sessionStore.js       # In-memory session management
│   └── data/
│       └── courses.js            # Curated course catalog (5 domains)
├── public/
│   ├── index.html                # SPA shell
│   ├── css/style.css             # Complete dark-theme UI
│   └── js/app.js                 # Frontend application logic
├── .env.example                  # Environment variable template
└── package.json
```

### Agentic Loop
```
User Message
     │
     ▼
Intent Detection (domain, level, name)
     │
     ▼
Onboarding Step Router
 ├── greeting   → Show domain picker, begin conversation
 ├── assessment → Ask skill questions via Granite, infer level
 └── roadmap    → Coach, adapt, track progress
     │
     ▼
IBM Granite (watsonx.ai) — Generates natural language responses
     │
     ▼
Session Profile Update + Roadmap Generation
     │
     ▼
Response to Frontend (message + roadmap + progress data)
```

---

## 🛠 Setup & Running

### Prerequisites
- Node.js 18+
- IBM Cloud account with watsonx.ai access

### 1. Clone & Install
```bash
git clone <repo-url>
cd learnmate-ai
npm install
```

### 2. Configure IBM Credentials
```bash
cp .env.example .env
```

Edit `.env`:
```env
WATSONX_API_KEY=your_ibm_cloud_api_key
WATSONX_PROJECT_ID=your_watsonx_project_id
WATSONX_URL=https://us-south.ml.cloud.ibm.com
GRANITE_MODEL_ID=ibm/granite-13b-chat-v2
```

#### Getting IBM watsonx.ai Credentials
1. Sign up at [IBM Cloud](https://cloud.ibm.com)
2. Create a **watsonx.ai** service instance (Lite tier available)
3. Generate an **API Key** from IAM → Service credentials
4. Create a **Project** in watsonx.ai and copy the Project ID

### 3. Start the Server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

Open **http://localhost:3000** in your browser.

> **Demo Mode**: If IBM credentials are not configured, the app runs in demo mode with pre-scripted responses so you can fully explore the UI.

---

## 🤖 IBM Granite Integration

LearnMate uses **IBM Granite-13b-Chat-v2** via the watsonx.ai Text Generation API for:

| Task | Granite Role |
|------|-------------|
| **Greeting & Discovery** | Natural conversation to identify student interests |
| **Skill Assessment** | Generates contextual questions tailored to domain |
| **Roadmap Introduction** | Creates personalized, encouraging pathway explanations |
| **Progress Coaching** | Adaptive advice based on completed courses |
| **Domain Switching** | Seamlessly transitions to new learning tracks |

### Sample API Flow
```
POST /ml/v1/text/generation?version=2023-05-29
Authorization: Bearer {IAM_TOKEN}
{
  "model_id": "ibm/granite-13b-chat-v2",
  "input": "<LearnMate system prompt + conversation context + student message>",
  "parameters": {
    "decoding_method": "greedy",
    "max_new_tokens": 400,
    "temperature": 0.7,
    "top_p": 0.9
  },
  "project_id": "<PROJECT_ID>"
}
```

---

## 🎯 Key Features

### Chat Interface
- Multi-turn conversational AI with persistent session memory
- Typing indicators and animated message bubbles
- Smart domain quick-picks when student is undecided
- Markdown rendering in responses

### Personalized Roadmap
- Visual timeline with 3 progressive phases (Beginner → Intermediate → Advanced)
- Per-phase progress bars
- Course cards with provider, duration, skill tags, and links
- One-click course completion marking

### Progress Tracking
- Circular progress ring in sidebar
- Per-phase completion percentages
- Full completed-course history

### Explore
- Browse all 5 learning domains
- Direct "Start Learning" → triggers chat with pre-filled domain

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat/start` | Start a new session |
| `POST` | `/api/chat/message` | Send a message to the agent |
| `GET` | `/api/chat/history/:sessionId` | Get conversation history |
| `GET` | `/api/roadmap/domains` | List all domains |
| `GET` | `/api/roadmap/:sessionId` | Get current roadmap |
| `POST` | `/api/roadmap/generate` | Manually generate roadmap |
| `POST` | `/api/progress/complete` | Mark course complete |
| `POST` | `/api/progress/uncomplete` | Undo course completion |
| `GET` | `/api/progress/:sessionId` | Get full progress report |
| `GET` | `/api/health` | Health check |

---

## 🧠 Technology Stack

| Layer | Technology |
|-------|-----------|
| **AI Model** | IBM Granite 13B Chat v2 |
| **AI Platform** | IBM watsonx.ai |
| **Backend** | Node.js + Express |
| **Frontend** | Vanilla HTML5 / CSS3 / JavaScript |
| **Session Store** | In-memory (production: Redis) |
| **Auth** | IBM IAM Token Exchange |

---

## 📄 License
MIT — Built for IBM Hackathon Problem Statement #12.
