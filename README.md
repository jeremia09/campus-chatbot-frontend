# University Chatbot AI Assistant — Frontend

React + Vite + Tailwind frontend for an AI-powered campus assistant chatbot
for TAR UMT (Tunku Abdul Rahman University of Management and Technology).
Students can log in and chat with an agentic AI assistant backed by a Flask
API; admins get a separate portal to oversee chats, students, the course
catalog, and student feedback/sentiment.

This repo is the **frontend only**. It talks to a separate Flask backend
(RAG + agentic tool-calling over Groq's `llama-3.3-70b-versatile`, SQLite,
ChromaDB) that is not part of this repo.

## What's actually built

- **Student chat** — real-time chat against the backend's agentic AI
  (knowledge-base search, live web search, and personal academic record
  lookups for logged-in students), with per-message timestamps, source
  links for web results, and chat history in a sidebar.
- **Login** — student ID + password auth; guest/anonymous chat is also
  supported.
- **Feedback & rating widget** — thumbs up/down under every assistant
  reply, and a 5-star rating with optional comment when the assistant
  explicitly asks the student to rate a service (e.g. accommodation, food,
  facilities). Feeds into the backend's sentiment-tracking system.
- **Avatar panel** — state-driven mascot (idle/listening/thinking/
  speaking/confused/etc.) with blink loop, lip sync, and breathing
  animation.
- **Admin portal** (separate login) — Overview/analytics (including AI-
  generated FAQ summaries and student feedback/sentiment summaries),
  Students tab, Course Catalog tab, and Chat Oversight (search, filter,
  view full transcripts, flag unresolved AI fallback replies).

## Requirements

- [Node.js](https://nodejs.org) (LTS version). Check with `node -v`.
- The backend running separately (see the backend repo/folder) — or see
  "Running without a backend" below if you just want to preview the UI.

## How to run this locally

1. Open this folder in VS Code (or your terminal of choice).
2. Install dependencies (only needed once, or after pulling changes that
   touch `package.json`):

   ```bash
   npm install
   ```

3. Point the frontend at your backend — open `src/utils/constants.js` and
   set:

   ```js
   export const API_BASE_URL = "http://127.0.0.1:5000"; // or your deployed backend URL
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. It'll print a local address, usually `http://localhost:5173`. Open
   that in your browser. Leave the terminal running; `Ctrl + C` to stop.

## Running without a backend

If you just want to preview the UI (e.g. a static demo link with no live
backend deployed), `npm run build` + deploying the `dist/` folder still
works — the app will load fully, but sending a chat message will fail
since there's nothing at `API_BASE_URL` to respond. This is fine for a
visual walkthrough, just not a working demo.

## Deployment

This is a static Vite build, so it can be hosted for free on Vercel or
Netlify:

- Build command: `npm run build`
- Output directory: `dist`
- Set `API_BASE_URL` in `src/utils/constants.js` to your live backend URL
  **before** building/pushing, if you want chat to actually work.

## Project structure

```
uni-chatbot/
├── index.html                  entry HTML file Vite loads first
├── package.json                dependency list + npm scripts
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── src/
    ├── main.jsx                 React entry point
    ├── App.jsx                  top-level routing (student app vs admin portal)
    ├── UniversityChatbot.jsx    main student chat container (state, API calls)
    ├── index.css                Tailwind imports
    ├── components/               student-facing UI pieces
    │   ├── ChatWindow.jsx         message list container
    │   ├── ChatBubble.jsx         single message bubble (+ rating widget)
    │   ├── RatingWidget.jsx       thumbs/stars feedback widget
    │   ├── MessageInput.jsx       the text input + send button
    │   ├── TypingIndicator.jsx    "AI is thinking" animation
    │   ├── SourceLinks.jsx        web search source citations
    │   ├── AvatarPanel.jsx        mascot avatar + state animations
    │   ├── TopBar.jsx             header bar
    │   ├── AccountMenu.jsx        account dropdown
    │   ├── HistorySidebar.jsx     past chat sessions list
    │   ├── LoginModal.jsx / ChangePasswordModal.jsx / ProfilePanel.jsx
    ├── admin/                    admin portal (separate auth + dashboard)
    │   ├── AdminPortal.jsx        admin auth gate
    │   ├── AdminLoginForm.jsx
    │   ├── AdminDashboard.jsx     tab container
    │   ├── AdminOverviewTab.jsx   stats, FAQ summary, feedback/sentiment summary
    │   ├── AdminStudentsTab.jsx / StudentDetailModal.jsx
    │   ├── AdminCatalogTab.jsx
    │   ├── AdminSessionsTab.jsx / ChatTranscriptModal.jsx
    │   └── StatCard.jsx
    ├── hooks/
    │   ├── useVoiceChat.js        mic input handling
    │   └── useClickOutside.js
    └── utils/
        ├── constants.js           API_BASE_URL + shared constants (single source of truth)
        ├── api.js                 fetch helpers
        ├── mascot.js               avatar animation timing/state config
        └── time.js
```

## Where to make changes

- **Backend URL:** `src/utils/constants.js` — `API_BASE_URL`. Everything
  else (admin, login, chat, ratings) reads from this one constant.
- **Branding/colors:** Tailwind classes throughout components; search for
  hex values if any custom colors were added outside the Tailwind config.
- **Rating/feedback behavior:** `RatingWidget.jsx` (UI) and
  `ChatBubble.jsx` (decides thumbs vs stars based on the backend's
  `feedback_requested` flag).

## Known limitations

- Live web search results depend on the backend's SearXNG instance being
  reachable — if the backend is deployed somewhere without a public
  SearXNG, that specific fallback won't return results (everything else
  still works).
- No offline/mock mode built in yet — the UI always expects a real
  backend at `API_BASE_URL`.
