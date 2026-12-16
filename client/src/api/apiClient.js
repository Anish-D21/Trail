const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_BASE = RAW_API_URL.replace(/\/+$/, '');

// Listeners notified when a request is taking long (Render cold start detection)
const coldStartListeners = new Set();
let activeSlowRequests = 0;

export const subscribeColdStart = (listener) => {
  coldStartListeners.add(listener);
  return () => coldStartListeners.delete(listener);
};

const notifyColdStart = (isWaking) => {
  coldStartListeners.forEach((cb) => cb(isWaking));
};

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem('trail_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let slowTimer = null;
  let markedSlow = false;

  // Trigger graceful "Waking up server..." indicator if request takes > 2.2s
  slowTimer = setTimeout(() => {
    markedSlow = true;
    activeSlowRequests += 1;
    notifyColdStart(true);
  }, 2200);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const msg =
        (data && typeof data === 'object' && data.message) ||
        `Request failed (${response.status})`;
      throw new ApiError(msg, response.status, data);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      'Unable to reach the Trail server. Please check your connection or wait a moment for the server to wake up.',
      0,
      null
    );
  } finally {
    if (slowTimer) clearTimeout(slowTimer);
    if (markedSlow) {
      activeSlowRequests = Math.max(0, activeSlowRequests - 1);
      if (activeSlowRequests === 0) {
        notifyColdStart(false);
      }
    }
  }
}

export const apiClient = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) =>
    request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) =>
    request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) =>
    request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
