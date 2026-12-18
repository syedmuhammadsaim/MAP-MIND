const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const GUEST_KEY = 'mapmind.guestId';

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getGuestId() {
  try {
    let id = window.localStorage.getItem(GUEST_KEY);
    if (!id) {
      id = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(GUEST_KEY, id);
    }
    return id;
  } catch {
    return 'public';
  }
}

function extractErrorMessage(data, status) {
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) return data.message;
    if (typeof data.detail === 'string' && data.detail.trim()) return data.detail;
    if (typeof data.title === 'string' && data.title.trim()) return data.title;
    if (data.errors && typeof data.errors === 'object') {
      const first = Object.values(data.errors).flat().find((value) => typeof value === 'string' && value.trim());
      if (first) return first;
    }
  }
  if (status === 429) return 'Too many requests. Wait a moment and try again.';
  if (status === 413) return 'This request is too large. Reduce the diagram size and try again.';
  if (status === 404) return 'The requested item was not found.';
  if (status >= 500) return 'The server had a problem. Please try again.';
  return 'The request failed. Please try again.';
}

export async function apiRequest(path, { method = 'GET', body, timeoutMs = 20000, signal } = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    const headers = { 'X-Guest-Id': getGuestId() };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    if (response.status === 204) return null;

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      throw new ApiError(extractErrorMessage(data, response.status), response.status);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error?.name === 'AbortError') {
      if (signal?.aborted) throw new ApiError('The request was cancelled.', 0);
      throw new ApiError('The request timed out. Check that the API server is running and try again.', 0);
    }
    throw new ApiError('Cannot reach the MAP-MIND API. Check that the backend is running on port 5080.', 0);
  } finally {
    window.clearTimeout(timeout);
    if (signal) signal.removeEventListener('abort', onAbort);
  }
}
