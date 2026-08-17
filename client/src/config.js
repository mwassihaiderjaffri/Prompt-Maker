/**
 * Centralized API Configuration for Jaffri Prompter Frontend.
 * Supports cross-origin backend deployments (e.g. Render / Railway backend with Vercel frontend)
 * via VITE_API_BASE_URL environment variable, while preserving local proxy fallback.
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || '';
export const API_BASE_URL = rawBaseUrl.endsWith('/') ? rawBaseUrl.slice(0, -1) : rawBaseUrl;

export function getApiUrl(endpoint) {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
}
