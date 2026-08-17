# System Architecture & Tech Stack — Jaffri Prompter / Prompt Maker

## 1. Split Deployment Architecture Overview
To guarantee reliable persistence of SQLite data and zero serverless filesystem truncation, Jaffri Prompter operates on a decoupled 2-tier hosting topology:

```
+------------------------------------+        HTTPS CORS        +-----------------------------------+
|         VERCEL FRONTEND            |  =====================>  |          RENDER BACKEND           |
| (Static React 19 + Vite Bundle)    |                          | (Node.js + Express + Persistent)  |
|  - URL: jaffriprompter.vercel.app  |  <=====================  |  - Persistent Disk: /data         |
|  - Env: VITE_API_BASE_URL          |   JSON APIs & JWT Tokens |  - Database: voiceprompt.db       |
+------------------------------------+                          +-----------------------------------+
```

- **Frontend Tier (Vercel):** High-performance static web application built with React 19 + Vite + Tailwind CSS. Served globally via Vercel Edge CDN. Configured with `VITE_API_BASE_URL` pointing to the Render backend URL.
- **Backend Tier (Render Web Service + Persistent Disk):** Persistent, long-running Node.js/Express service. Mounts a **Render Persistent Disk** (e.g., at `/data/voiceprompt.db` or `./voiceprompt.db`) to ensure the SQLite database file persists safely across container restarts, deploys, and updates.

## 2. Environment Variables & Security
- **Vercel Frontend Environment Variables:**
  - `VITE_API_BASE_URL`: Public HTTPS URL of the backend service (e.g. `https://prompt-maker-backend.onrender.com`).
- **Render Backend Environment Variables:**
  - `GEMINI_API_KEY`: Server-side Google Gemini AI API key.
  - `OPENAI_API_KEY`: Server-side OpenAI API key.
  - `JWT_SECRET`: Crypto secret used for user & admin JWT verification.
  - `FRONTEND_URL`: Allowed CORS origin (e.g. `https://jaffriprompter.vercel.app`).
  - `NODE_ENV`: Set to `production`.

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
