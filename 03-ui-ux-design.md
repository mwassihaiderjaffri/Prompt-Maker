# UI/UX Design Doc — Jaffri Prompter (Local Build)

## 1. Design Principles
- **Streamlined & Focused:** Daily-use personal and multi-tenant tool opening directly into the main workspace.
- **Flicker-Free Theme System:** `useLayoutEffect` synchronization ensuring instant dark/light theme switching with zero component flash across all views and modals.
- **Micro-Animations & Visual Polish:** Pulsing mic indicator, gradient accents, responsive cards.
- **Strict RBAC Navigation:** Standard 'User' accounts are blocked from accessing Admin views, presenting a clear 403 Unauthorized state.
- **Usage Visibility:** Real-time prompt counter badge (`Session Prompts: X/15 Used` vs `Pro Unlimited Active`).

## 2. Global Navigation & Header
- **Brand Identity:** Gradient logo icon + "Jaffri Prompter" title.
- **User Account Badge:** Displays active logged-in user name and Sign Out button, or "Sign In" button opening `AuthModal`.
- **Action Controls:** Admin button (`/admin`), Settings gear icon (`/settings`), Theme toggle button (`useTheme()`).

## 3. Pro Upsell Modal (`UpsellModal.jsx`)
- Triggered automatically when session prompt count reaches 15 (HTTP 429).
- Visual elements:
  - Amber Pro crown badge & header text.
  - Features comparison table (Unlimited Prompts, Smart Classifier, Context Windowing, Priority Dual Fallback).
  - Lifetime Pro Pricing card ($49).
  - One-click "Unlock Unlimited Pro Access" button calling `/api/session/upgrade`.

## 4. Main Workspace (`/`)
- **Idea Input Card:** Mic button with pulse ring, input language dropdown, textarea with clear button, "Generate Prompt" submit button.
- **Session Usage Counter Badge:** Shows active session prompt count (`X/15 Free` or `Pro Unlimited`).
- **Output Section:** "Your Idea" reference card & "Generated Prompt" engineered card with action bar (Regenerate, Improve, Edit, Copy).
- **History Sidebar:** Search filter, timestamped entries, single entry delete, clear all.

## 5. Admin Command Center (`/admin`)
- **Strict RBAC Guard:** Blocks non-admin users with a 403 Unauthorized view.
- **Active User Directory:** Registered users table, role dropdown (`user` vs `admin`), per-user prompt history inspection modal.
- **14-Day Activity Chart:** Interactive SVG database-driven histogram.
- **Direct API Key Configuration:** Masked inputs for Gemini & OpenAI keys and priority selector saved to `.env`.
