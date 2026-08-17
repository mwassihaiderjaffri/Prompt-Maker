/**
 * Centralized API Configuration for Jaffri Prompter Frontend.
 * Supports cross-origin backend deployments (Render/Railway) or Vercel Serverless Functions.
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || '';
export const API_BASE_URL = rawBaseUrl.endsWith('/') ? rawBaseUrl.slice(0, -1) : rawBaseUrl;

export function getApiUrl(endpoint) {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
}

export async function safeParseJson(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (_) {
    if (!res.ok) {
      throw new Error(
        `Backend API error (${res.status} ${res.statusText}). If deploying on Vercel, ensure GEMINI_API_KEY & JWT_SECRET environment variables are set in your Vercel Project Settings.`
      );
    }
    throw new Error('Failed to parse API response as JSON.');
  }
}
