# System Architecture & Tech Stack — Jaffri Prompter / Prompt Maker

## 1. Unified Vercel Full-Stack Architecture
Jaffri Prompter operates on a unified single-repository full-stack architecture deployable natively on Vercel:

```
+-------------------------------------------------------------------------+
|                        VERCEL DEPLOYMENT PLATFORM                        |
|                                                                         |
|  +--------------------------------+   +------------------------------+  |
|  |       REACT 19 VITE UI         |   |   VERCEL SERVERLESS FUNCTION |  |
|  |  (Static Bundle: client/dist)  |   |    (Express API: api/index)  |  |
|  |  - Path: / (SPA catch-all)     |   |    - Path: /api/*            |  |
|  +--------------------------------+   +------------------------------+  |
+-----------------------------------|-------------------------------------+
                                    |
                       LibSQL / Turso Cloud Connection
                                    |
                                    v
                  +-----------------------------------+
                  |   TURSO CLOUD SQLITE DATABASE     |
                  |  - Tables: conversions, users,    |
                  |    admin_users, prompt_sessions   |
                  +-----------------------------------+
```

- **Frontend:** React 19 + Vite + Tailwind CSS v4. Compiled to `client/dist` and served statically by Vercel Edge CDN. SPA routes (`/`, `/settings`, `/privacy`, `/admin`) are served via `client/dist/index.html`.
- **Backend / API:** Serverless Node.js Express application mounted at `api/index.js`. Handles all `/api/*` routes natively on Vercel serverless environment.
- **Database Abstraction (`server/db/db.js`):**
  - **Production (Vercel):** Connects to Turso Cloud SQLite (`@libsql/client`) via `TURSO_DATABASE_URL`, persisting all user accounts, admin sessions, history, and prompt conversions across serverless invocations.
  - **Local Development:** Automatically falls back to local `voiceprompt.db` file when `TURSO_DATABASE_URL` is omitted.

## 2. Environment Variables
- `GEMINI_API_KEY`: Server-side Google Gemini AI API key.
- `OPENAI_API_KEY`: Server-side OpenAI API key.
- `JWT_SECRET`: Crypto secret used for user & admin JWT verification.
- `TURSO_DATABASE_URL`: Turso Cloud SQLite connection URL (e.g. `libsql://...turso.io`).
- `TURSO_AUTH_TOKEN`: Turso Cloud SQLite authentication token.
- `ADMIN_USERNAME`: Default admin username (`admin`).
- `ADMIN_PASSWORD`: Default admin password (`admin123`).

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
  role TEXT DEFAULT 'user',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prompt_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  prompt_count INTEGER DEFAULT 0,
  is_unlimited INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```
