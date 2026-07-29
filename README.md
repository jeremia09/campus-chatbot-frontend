# University AI Assistant — UI Prototype

A working front-end prototype for the university chatbot: chat interface
+ companion avatar panel with idle/listening/speaking states.

## What's real vs. fake right now

- **Real:** the UI itself — typing, sending, quick-action buttons, the
  avatar's animated states, layout, styling. All genuinely interactive.
- **Fake (placeholder):** the "AI" replies. `src/UniversityChatbot.jsx`
  has a `findReply()` function that just matches keywords and returns
  pre-written text. There is no real LLM, RAG, or backend connected yet.
  That's the next phase of the project.

## Requirements

- [Node.js](https://nodejs.org) (LTS version) installed on your computer.
  Check it's installed by running `node -v` in a terminal.

## How to run this

1. Open this folder (`uni-chatbot`) in VS Code.
2. Open a terminal in VS Code: `Terminal` → `New Terminal`.
3. Install dependencies (only needed once):

   ```bash
   npm install
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. It will print a local address, usually `http://localhost:5173`.
   Open that in your browser — the chatbot UI will be running live.
   Leave the terminal running; closing it stops the server.

6. To stop the server, click into the terminal and press `Ctrl + C`.

## Project structure

```
uni-chatbot/
├── index.html              entry HTML file Vite loads first
├── package.json            dependency list + npm scripts
├── tailwind.config.js       Tailwind setup
├── postcss.config.js
├── vite.config.js
└── src/
    ├── main.jsx             React entry point
    ├── App.jsx              renders the chatbot component
    ├── index.css            Tailwind imports
    └── UniversityChatbot.jsx   <-- the actual chatbot UI component
```

## Where to make changes

- **Replace the fake AI logic:** open `src/UniversityChatbot.jsx`, find
  `findReply()` and the `sendMessage()` function. Swap the `setTimeout`
  mock with a real `fetch()` call to your RAG/LLM API once it exists.
- **Change colors/branding:** search for the hex codes (`#15233B`,
  `#C99A3D`, `#F7F5F0`) in `UniversityChatbot.jsx` — these are the navy,
  gold, and background tones used throughout.
- **Change the university name:** look for "Westbridge University" in
  the same file and replace with your actual university name.

## Next steps (not built yet)

- Connect a real LLM + RAG backend for actual answers
- Wire up real speech-to-text for the mic button
- Wire up real text-to-speech + avatar animation for spoken replies
- Add a way to show "logged in as [student]" for member-specific queries
