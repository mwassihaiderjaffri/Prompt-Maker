# System Architecture & Tech Stack — Jaffri Prompter (Local Build)

## 1. Tech Stack Summary
- **Frontend:** React 19 + Vite + Tailwind CSS + Lucide Icons
- **Backend:** Node.js + Express (ES Modules)
- **Database:** SQLite3 (`voiceprompt.db`, file-based)
- **Auth & Security:** User registration & login with bcrypt password hashing; JWT session tokens (`AuthProvider`); strict RBAC middleware (`requireAdmin`).
- **Client Routing & Context:** Custom URL history Router Context (`RouterProvider`), Flicker-Free Global Theme Context (`ThemeProvider`), and Auth Context (`AuthProvider`).
- **Speech-to-text:** Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with N-gram word overlap de-duplication & debouncing.
- **AI Orchestrator & Token Optimization:** Server-side Dynamic Classifier module (`server/orchestrator/orchestrator.js`) selecting minimal high-efficiency prompt frameworks (`CONCISE_DIRECT`, `REWRITE_POLISH`, `STRUCTURED_ARCHITECT`) with session context windowing.
- **Usage Limits:** 15-prompt session cap (`prompt_sessions` table) triggering `UpsellModal` and `POST /api/session/upgrade` flow.

## 2. Updated Project Structure
```
Voice Prompter/
├── client/                     # React 19 frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AuthModal.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── HistorySidebar.jsx
│   │   │   ├── IdeaInput.jsx
│   │   │   ├── MicButton.jsx
│   │   │   ├── OutputCard.jsx
│   │   │   ├── PrivacyPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   └── UpsellModal.jsx  # Pro upgrade & session limit modal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── RouterContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks/
│   │   │   └── useSpeechRecognition.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── vite.config.js
├── server/                      # Express backend
│   ├── db/
│   │   ├── db.js
│   │   └── schema.sql
│   ├── middleware/
│   │   ├── auth.js              # authenticateToken, optionalAuthenticateToken, requireAdmin
│   │   └── rateLimit.js
│   ├── orchestrator/
│   │   └── orchestrator.js      # Dynamic Classifier & Context Windowing
│   ├── routes/
│   │   ├── admin.js
│   │   ├── auth.js
│   │   ├── generate.js          # 15-prompt cap & session upgrade
│   │   └── history.js
│   ├── scripts/
│   │   └── seed-admin.js
│   └── index.js
├── .env                          # gitignored
├── .env.example
├── CHANGELOG.md
└── package.json
```

## 3. Database Schema
```sql
CREATE TABLE IF NOT EXISTS conversions (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  session_id TEXT,
  original_transcript TEXT NOT NULL,
  generated_output TEXT NOT NULL,
  edited_output TEXT,
  language TEXT,
  classifier_mode TEXT DEFAULT 'STRUCTURED_ARCHITECT',
  tokens_used INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'user',        -- 'user' | 'admin'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prompt_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  prompt_count INTEGER DEFAULT 0,
  is_unlimited INTEGER DEFAULT 0,  -- 0 for Free (15 prompt limit), 1 for Pro
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 4. Key API Endpoints
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new user account `{ name, email, password }` |
| POST | `/api/auth/login` | Public | Authenticate user `{ email, password }` and return JWT |
| GET | `/api/auth/me` | JWT Protected | Return authenticated user profile |
| POST | `/api/generate-prompt` | Optional JWT | Process prompt via Dynamic Classifier & Context Windowing, enforce 15-prompt session cap, return output |
| POST | `/api/session/upgrade` | Public | Unlock unlimited session prompt quota (`is_unlimited = 1`) |
| GET | `/api/history` | Public | Returns conversion records ordered by `created_at DESC` |
| PATCH | `/api/history/:id` | Public | Updates `edited_output` for an entry |
| DELETE | `/api/history/:id` | Public | Deletes a single history record |
| DELETE | `/api/history` | Public | Clears all history records |
| POST | `/api/admin/login` | Rate Limited | Validates admin credentials via bcrypt, returns 24h JWT token |
| GET | `/api/admin/overview` | `requireAdmin` | Returns system overview & 14-day histogram |
| GET | `/api/admin/users` | `requireAdmin` | Returns User Directory list with total prompt counts |
| GET | `/api/admin/users/:userId/conversions` | `requireAdmin` | Returns per-user prompt conversion history |
| PATCH | `/api/admin/users/:userId/role` | `requireAdmin` | Updates user role (`user` vs `admin`) |
| DELETE | `/api/admin/users/:userId` | `requireAdmin` | Deletes user account and associated prompt history |
| POST | `/api/admin/settings` | `requireAdmin` | Updates Gemini/OpenAI API keys and execution priority in `.env` |
| DELETE | `/api/admin/conversions/:id` | `requireAdmin` | Admin deletion of any conversion record |
