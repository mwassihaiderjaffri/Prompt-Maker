# Product Requirements Document — Jaffri Prompter (Local Build)

## 1. Overview
Jaffri Prompter is a personal and multi-tenant AI system that converts rough, spoken ideas (Urdu / Roman Urdu / English / Hinglish) into structured, professionally engineered English prompts. This document defines the source of truth for the system architecture, AI pipeline, frontend UI, user accounts, strict RBAC security, admin command center, and token optimization standards.

## 2. Users & RBAC Authorization
- **End Users:** Self-register (`POST /api/auth/register`) or sign in (`POST /api/auth/login`), create engineered prompts via voice/text, view personal prompt history, and manage account settings. Standard 'User' sessions are strictly prohibited from accessing `/admin` routes or `/api/admin/*` APIs.
- **Admin:** System oversight — manage API keys, view system analytics, manage user accounts/roles (`user` vs `admin`), inspect per-user prompt history, and delete conversion records. Admin access is restricted exclusively to users with the `admin` role flag (`requireAdmin` middleware).

## 3. Core Features

### 3.1 Idea Input & Sanitization Layer
- Central mic button with pulse animation during recording.
- Live transcript display with manual text editing support.
- Language selector: Urdu, English, Hinglish/Hindi, Roman Urdu. Default: Urdu.
- **Input De-duplication & Stabilization:**
  - **Debounce:** transcript state finalizes ~500ms after the last recognition result.
  - **Word N-Gram Overlap De-duplication:** checks incoming STT chunks against trailing word windows to drop exact repeats, partial duplicates, and overlapping speech phrases.
  - **Silent Auto-Restart:** handles unexpected `onerror`/`onend` events mid-session cleanly without duplicating audio sessions unless explicitly stopped.

### 3.2 AI Processing Pipeline — Token Optimization & Dynamic Classifier
- **Intent Classifier (`classifyInputIntent`)**: Categorizes inputs into `CONCISE_DIRECT`, `REWRITE_POLISH`, or `STRUCTURED_ARCHITECT` to select minimal, high-efficiency system instructions and eliminate redundant boilerplate.
- **Context Windowing**: Passes the last 8 turns of session history from `conversions` into the Orchestrator payload so follow-up commands retain state while staying within optimal token bounds.
- **Result-Driven Prompt Engineering**: Generates sharp, actionable English prompts without inventing creative or technical details unstated by the user.
- **Multi-Provider Fallback**: Google Gemini primary, OpenAI fallback (configurable server-side).

### 3.3 Session Usage Limits & Upsell Flow
- **15-Prompt Session Cap**: Free sessions are capped at 15 prompt generations tracked in `prompt_sessions`.
- **Upsell Modal (`UpsellModal.jsx`)**: Upon hitting the 15-prompt cap (HTTP 429), an interactive Pro Upsell modal triggers, offering feature comparisons, Lifetime pricing ($49), and an instant "Unlock Unlimited Access" action (`POST /api/session/upgrade`).

### 3.4 Output Actions
- **Regenerate:** re-run generation on the original input.
- **Improve:** ask AI to refine and deepen the engineered prompt further.
- **Edit:** inline textarea editing with Save/Cancel. Saved edits overwrite current version across Copy and History.
- **Copy:** copies active prompt output to clipboard.

### 3.5 History Sidebar
- Database persistence for every conversion and edit (`conversions` SQLite table).
- Recent-first sidebar list with short preview, language tag, and timestamp.
- Click to load entry into main workspace; single-entry deletion and clear-all support.

### 3.6 Global Theme System
- React Context (`ThemeContext`) applied at app root with `useLayoutEffect` controlling `dark` class on `document.documentElement` synchronously, preventing initial component flash or flickering across all routes, modals, settings, and dashboards.

### 3.7 Settings & Privacy Policy Pages
- **Settings Page (`/settings`):** Accessible via header gear icon across both main tool and admin views.
- **Privacy Policy Page (`/privacy`):** Official 6-section privacy policy covering data collection, bcrypt password storage, admin visibility, retention, and deletion rights.

### 3.8 Admin Command Center & User Directory
- Protected route (`/admin`) guarded by `[authenticateToken, requireAdmin]` middleware. Standard users receive HTTP 403 Access Denied.
- **User Directory & Account Management:** Complete list of registered users with role permissions (`user` vs `admin`), total prompts count, and per-user interaction history inspection modal.
- **Direct API Key Management:** input fields for Gemini & OpenAI keys saved to `.env` (displayed as masked connection status `AIzaSy...4x1A`).
- **Activity Analytics & 14-Day Chart:** Total Conversions, Active Users, Today/This Week counts, and 14-day database-driven histogram.

## 4. Non-Functional Requirements
- Zero client-side key leakage — all provider calls proxied server-side.
- Passwords stored exclusively as bcrypt hashes.
- `.env` file gitignored.
- Fully responsive across desktop and mobile devices.
