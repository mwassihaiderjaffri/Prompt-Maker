# Changelog — Jaffri Prompter / Prompt Maker

All notable changes to the Jaffri Prompter project will be documented in this file.

## [1.4.0] - 2026-08-17

### Added - Split Deployment Architecture & Render Persistent Disk Backend
- **Centralized API Config (`client/src/config.js`):** Added `VITE_API_BASE_URL` resolution across all frontend API calls (`App.jsx`, `AuthContext.jsx`, `AdminDashboard.jsx`, `UpsellModal.jsx`) allowing Vercel static frontend to communicate seamlessly with a remote Express backend.
- **Cross-Origin CORS Middleware:** Configured `cors` in `server/index.js` supporting Vercel production domains (`jaffriprompter.vercel.app`, `*.vercel.app`) and dynamic `FRONTEND_URL` environment variable.
- **Persistent Backend Deployment Architecture:** Documented split-hosting setup (Vercel for static Vite bundle + Render Web Service with Persistent Disk for Express & SQLite database persistence).
- **GitHub Synchronization:** Pushed all updates to `https://github.com/mwassihaiderjaffri/Prompt-Maker`.

## [1.3.0] - 2026-08-17

### Added - Token Optimization, RBAC Guarding & 15-Prompt Pro Upsell
- **Strict Role-Based Access Control (RBAC):** Added `requireAdmin` middleware in `server/middleware/auth.js` enforcing HTTP 403 Forbidden for non-admin users on all `/api/admin/*` endpoints and `/admin` frontend routes.
- **Dynamic Intent Classifier:** Implemented `classifyInputIntent()` in `server/orchestrator/orchestrator.js` categorizing inputs into `CONCISE_DIRECT`, `REWRITE_POLISH`, or `STRUCTURED_ARCHITECT` to use minimal high-efficiency prompt instructions and eliminate redundant boilerplate.
- **Conversational Context Windowing:** Added multi-turn session history (up to last 8 turns) to Orchestrator prompt payloads, enabling follow-up commands to maintain state within optimal token boundaries.
- **15-Prompt Session Cap:** Created `prompt_sessions` table tracking session prompt counts, enforcing a 15-prompt free quota per session (`HTTP 429`).
- **Interactive Pro Upsell Modal (`UpsellModal.jsx`):** Added a Pro subscription upgrade modal with feature comparison, $49 lifetime pricing, and one-click session unlock (`POST /api/session/upgrade`).
- **Flicker-Free Global Theme Refactoring:** Updated `ThemeContext.jsx` with `useLayoutEffect` to apply `dark` class synchronously on startup, eliminating component flash across all views and modals.

## [1.2.0] - 2026-08-17

### Added - Active Multi-User Accounts & User Directory
- **User Authentication System:** Added user registration (`POST /api/auth/register`), login (`POST /api/auth/login`), and profile verification (`GET /api/auth/me`) using bcrypt password hashing and JWT token authentication.
- **Frontend Auth Integration:** Created `AuthContext.jsx` and `AuthModal.jsx` supporting user registration and sign-in from the main header.
- **Per-User Prompt Association:** Updated `conversions` table with `user_id` foreign reference and updated `/api/generate-prompt` to associate generated prompts with the logged-in user.
- **Admin User Directory Panel:** Added an active **User Directory & Account Management** table in `AdminDashboard.jsx` listing all registered users with prompt counts, joined date, and last active timestamp.

## [1.1.0] - 2026-08-17

### Added
- **AI Processing Pipeline Orchestrator:** Implemented `server/orchestrator/orchestrator.js` enforcing prompt structure frameworks.
- **Input De-duplication Layer:** Added word N-gram overlap de-duplication algorithm, 500ms debouncing, and silent auto-restart error handling in `useSpeechRecognition.js`.
- **Global Theme Provider:** Created `ThemeContext` providing unified light/dark mode control across all pages.
- **Admin Dashboard Enhancements:** Added analytics, 14-day activity chart, and conversation log viewer.
