import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import { queryGet, queryAll, queryRun } from '../db/db.js';
import { buildPromptPayload } from '../orchestrator/orchestrator.js';
import { optionalAuthenticateToken } from '../middleware/auth.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const router = express.Router();
const MAX_FREE_PROMPTS_PER_SESSION = 15;

async function callGemini({ systemPrompt, userPrompt }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) throw new Error('GEMINI_API_KEY is not configured in .env');

  const genAI = new GoogleGenerativeAI(apiKey.trim());
  const candidateModels = ['gemini-1.5-flash', 'gemini-2.5-flash', 'gemini-1.5-pro', 'gemini-pro'];

  let lastError = null;
  for (const modelName of candidateModels) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
      });
      const result = await model.generateContent(userPrompt);
      const responseText = result.response.text();
      if (responseText && responseText.trim()) {
        return responseText.trim();
      }
    } catch (err) {
      lastError = err;
      console.warn(`Gemini model ${modelName} attempt failed:`, err.message);
    }
  }
  throw lastError || new Error('Gemini API calls failed across candidate models');
}

async function callOpenAI({ systemPrompt, userPrompt }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || !apiKey.trim()) throw new Error('OPENAI_API_KEY is not configured in .env');

  const openai = new OpenAI({ apiKey: apiKey.trim() });
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });
  const content = response.choices?.[0]?.message?.content;
  if (!content) throw new Error('OpenAI returned an empty response');
  return content.trim();
}

router.post('/generate-prompt', optionalAuthenticateToken, async (req, res) => {
  try {
    const { transcript, language = 'Urdu', action = 'generate' } = req.body;
    let sessionId = req.body.sessionId || req.headers['x-session-id'];

    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      return res.status(400).json({ error: 'Transcript is required' });
    }

    const userId = req.body.userId || req.user?.id || null;

    // Ensure session ID exists
    if (!sessionId) {
      sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    }

    // Query or create prompt session
    let session = await queryGet('SELECT * FROM prompt_sessions WHERE id = ?', [sessionId]);
    if (!session) {
      const nowIso = new Date().toISOString();
      await queryRun(
        `INSERT INTO prompt_sessions (id, user_id, prompt_count, is_unlimited, created_at, updated_at)
         VALUES (?, ?, 0, 0, ?, ?)`,
        [sessionId, userId, nowIso, nowIso]
      );
      session = { id: sessionId, user_id: userId, prompt_count: 0, is_unlimited: 0 };
    }

    // Check 15-prompt session cap
    if (session.prompt_count >= MAX_FREE_PROMPTS_PER_SESSION && session.is_unlimited === 0) {
      return res.status(429).json({
        error: `Session prompt limit reached (${session.prompt_count}/${MAX_FREE_PROMPTS_PER_SESSION} prompts used). Upgrade to Jaffri Prompter Pro for unlimited prompts.`,
        limitReached: true,
        promptCount: session.prompt_count,
        maxLimit: MAX_FREE_PROMPTS_PER_SESSION,
        sessionId,
      });
    }

    // Retrieve recent session history for context windowing (up to 8 turns)
    const conversationHistory = await queryAll(
      `SELECT original_transcript, generated_output, edited_output
       FROM conversions
       WHERE session_id = ?
       ORDER BY created_at ASC
       LIMIT 8`,
      [sessionId]
    );

    // Build token-optimized prompt payload
    const payload = buildPromptPayload({
      transcript,
      language,
      action,
      conversationHistory,
    });

    const priorityList = (process.env.AI_PROVIDER_PRIORITY || 'gemini,openai')
      .split(',')
      .map((p) => p.trim().toLowerCase());

    let output = null;
    let providerUsed = null;
    let errors = [];

    for (const provider of priorityList) {
      try {
        if (provider === 'gemini') {
          output = await callGemini(payload);
          providerUsed = 'Gemini';
          break;
        } else if (provider === 'openai') {
          output = await callOpenAI(payload);
          providerUsed = 'OpenAI';
          break;
        }
      } catch (err) {
        console.warn(`Provider ${provider} failed:`, err.message);
        errors.push(`${provider}: ${err.message}`);
      }
    }

    if (!output) {
      return res.status(500).json({
        error: `AI Generation failed across configured providers. (${errors.join('; ')})`,
      });
    }

    const id = 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    const createdAt = new Date().toISOString();
    const approxTokens = Math.ceil(
      (payload.systemPrompt.length + payload.userPrompt.length + output.length) / 4
    );

    await queryRun(
      `INSERT INTO conversions (id, user_id, session_id, original_transcript, generated_output, edited_output, language, classifier_mode, tokens_used, created_at)
       VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`,
      [
        id,
        userId,
        sessionId,
        transcript.trim(),
        output,
        language,
        payload.intentMode,
        approxTokens,
        createdAt,
      ]
    );

    // Increment session prompt count
    const updatedCount = session.prompt_count + 1;
    await queryRun(
      `UPDATE prompt_sessions SET prompt_count = ?, updated_at = ? WHERE id = ?`,
      [updatedCount, createdAt, sessionId]
    );

    return res.json({
      id,
      session_id: sessionId,
      user_id: userId,
      original_transcript: transcript.trim(),
      generated_output: output,
      edited_output: null,
      language,
      created_at: createdAt,
      providerUsed,
      intentMode: payload.intentMode,
      tokensUsed: approxTokens,
      promptCount: updatedCount,
      maxLimit: MAX_FREE_PROMPTS_PER_SESSION,
      isUnlimited: session.is_unlimited === 1,
    });
  } catch (err) {
    console.error('Error generating prompt:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// POST /api/session/upgrade (Mock payment / unlock session)
router.post('/session/upgrade', async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const nowIso = new Date().toISOString();
    let session = await queryGet('SELECT * FROM prompt_sessions WHERE id = ?', [sessionId]);

    if (!session) {
      await queryRun(
        `INSERT INTO prompt_sessions (id, prompt_count, is_unlimited, created_at, updated_at)
         VALUES (?, 0, 1, ?, ?)`,
        [sessionId, nowIso, nowIso]
      );
    } else {
      await queryRun(
        `UPDATE prompt_sessions SET is_unlimited = 1, updated_at = ? WHERE id = ?`,
        [nowIso, sessionId]
      );
    }

    return res.json({
      message: 'Session successfully upgraded to Jaffri Prompter Pro Unlimited!',
      sessionId,
      isUnlimited: true,
    });
  } catch (err) {
    console.error('Upgrade error:', err);
    return res.status(500).json({ error: 'Failed to upgrade session' });
  }
});

export default router;
