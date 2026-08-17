/**
 * Token-Optimized Dynamic Orchestrator Module for Jaffri Prompter.
 * Features:
 * 1. Intent Classifier (CONCISE_DIRECT | REWRITE_POLISH | STRUCTURED_ARCHITECT)
 * 2. Minimal High-Efficiency System & User Prompting (eliminates redundant boilerplate)
 * 3. Conversational Context Windowing (incorporates recent session history)
 */

export function classifyInputIntent(transcript) {
  const text = (transcript || '').trim();
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const lower = text.toLowerCase();

  // Check for short direct instructions or follow-up edits
  if (
    wordCount <= 15 ||
    lower.startsWith('make it') ||
    lower.startsWith('add ') ||
    lower.startsWith('change ') ||
    lower.startsWith('fix ') ||
    lower.startsWith('rewrite ') ||
    lower.startsWith('shorten') ||
    lower.startsWith('translate')
  ) {
    return 'CONCISE_DIRECT';
  }

  // Check for architectural / full project descriptions
  if (
    lower.includes('app') ||
    lower.includes('website') ||
    lower.includes('system') ||
    lower.includes('database') ||
    lower.includes('store') ||
    lower.includes('platform') ||
    lower.includes('architecture') ||
    wordCount > 40
  ) {
    return 'STRUCTURED_ARCHITECT';
  }

  // Default to clean rewrite polish
  return 'REWRITE_POLISH';
}

export function buildPromptPayload({
  transcript,
  language = 'Urdu',
  action = 'generate',
  conversationHistory = [],
}) {
  const intentMode = classifyInputIntent(transcript);

  // Build compact conversational history window (up to last 4 turns)
  let historyBlock = '';
  if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
    const recentTurns = conversationHistory.slice(-4);
    const turnStrings = recentTurns.map(
      (turn, index) =>
        `Turn ${index + 1} User: "${turn.original_transcript}"\nTurn ${index + 1} Output: "${
          turn.edited_output || turn.generated_output
        }"`
    );
    historyBlock = `\n\n### RECENT SESSION CONTEXT:\n${turnStrings.join('\n\n')}`;
  }

  let systemPrompt = '';
  let userPrompt = '';

  if (intentMode === 'CONCISE_DIRECT') {
    systemPrompt = `You are a high-efficiency prompt architect. Reconstruct the user's input into a sharp, clear, actionable English prompt. Eliminate unnecessary boilerplate. Include only specified constraints. Do NOT invent unstated creative details. Output ONLY the engineered prompt string.`;

    userPrompt = `Input Language: ${language}${historyBlock}\nRaw Idea:\n"${transcript.trim()}"`;
  } else if (intentMode === 'REWRITE_POLISH') {
    systemPrompt = `You are a professional context engineer. Reconstruct the user's idea into a polished, natural, professional English prompt. Use clear paragraphs or bullet points. Preserve 100% of user intent. If key details are missing, append a brief "Not specified" line. Do NOT invent creative details. Output ONLY the engineered prompt.`;

    userPrompt = `Input Language: ${language}${historyBlock}\nRaw Idea:\n"${transcript.trim()}"`;
  } else {
    // STRUCTURED_ARCHITECT
    systemPrompt = `You are a Lead AI Prompt Architect. Transform the user's idea into a structured, result-driven English prompt framework:
# Role & Persona
# Context & Background
# Primary Task
# Structure & Deliverables
# Constraints
# Not Specified / Gaps
# Expected Output

RULES: Only include stated/implied facts. Itemize gaps under "Not Specified". Do NOT invent details. Output ONLY the engineered prompt.`;

    userPrompt = `Input Language: ${language}${historyBlock}\nRaw Idea:\n"${transcript.trim()}"`;
  }

  if (action === 'improve') {
    userPrompt += `\n\n[Instruction: Deepen precision and structural clarity while maintaining strict factual boundaries.]`;
  }

  return {
    systemPrompt,
    userPrompt,
    intentMode,
  };
}
