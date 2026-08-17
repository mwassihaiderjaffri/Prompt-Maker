# Master Build Prompts — Jaffri Prompter (Local Build)

Feed these to your coding agent **one at a time, in order**. Wait for each step to complete and test it before moving to the next.

Before Step 1, make sure the agent has access to `01-prd.md`, `02-tech-architecture.md`, `03-ui-ux-design.md`, and `CHANGELOG.md`.

---

## Step 1 — Scaffold & Core Architecture
```
Scaffold the "Jaffri Prompter" project with React 19 + Vite + Tailwind CSS frontend and Node.js + Express + SQLite backend. Include RouterProvider for history-based URL routing (/ , /settings, /privacy, /admin) and ThemeProvider for global theme management. Set up .env.example with GEMINI_API_KEY, OPENAI_API_KEY, AI_PROVIDER_PRIORITY, ADMIN_USERNAME, ADMIN_PASSWORD_HASH, JWT_SECRET, and PORT.
```

## Step 2 — Voice Input & Sanitization Layer
```
Implement the "Describe Your Idea" input screen with SpeechRecognition API integration, language selector (Urdu, English, Hinglish-Hindi, Roman Urdu), live transcript display, and manual typing support. Add input stabilization: 500ms debouncing, word n-gram overlap de-duplication to prevent word/phrase repetition bugs, and silent auto-restart on unexpected STT disconnection.
```

## Step 3 — AI Processing Pipeline & Orchestrator Upgrade
```
Build the server-side Orchestrator module (server/orchestrator/orchestrator.js). For every generation request, construct a structured payload specifying: Persona (implied domain expert), Context, Task, Structure & Format, Constraints (strictly enforcing zero invented details), Not Specified / Gaps to Clarify, Internal CoT Reasoning Step (hidden from client), and Expected Output format. Wire POST /api/generate-prompt to call Gemini primary and OpenAI fallback using this payload.
```

## Step 4 — Output Actions & Conversion History
```
Implement OutputCard with Regenerate, Improve (deepening prompt structure), Edit (inline textarea with Save/Cancel updating edited_output), and Copy. Wire HistorySidebar (GET/PATCH/DELETE /api/history) with search filter, entry selection, per-item delete, and clear-all.
```

## Step 5 — Global Theme Manager, Settings & Privacy Pages
```
Implement ThemeContext applied at app root controlling light/dark themes on all routes without page reload. Add a gear icon to Header routing to /settings. Create SettingsPage (/settings) housing Appearance and Privacy sections. Create PrivacyPage (/privacy) rendering the official 6-section privacy policy.
```

## Step 6 — Admin Command Center & Analytics Upgrade
```
Implement admin auth (POST /api/admin/login with bcrypt & JWT rate limiting). Build AdminDashboard (/admin) featuring: direct API key entry saving to .env (displayed only as masked connection status), Activity Analytics (Total, Today, This Week), 14-day Activity Chart driven by database records, searchable/filterable Conversation Log Viewer with detailed modal, and explicit banner stating v2 scope for multi-user directory.
```

## Step 7 — Verification & Documentation Synchronization
```
Perform an end-to-end verification pass across all routes (/ , /settings, /privacy, /admin). Verify speech input de-duplication, Orchestrator prompt structure, theme toggle consistency, API key masking, and analytics accuracy. Update 01-prd.md, 02-tech-architecture.md, 03-ui-ux-design.md, 04-master-build-prompts.md, and append the pass summary to CHANGELOG.md.
```
