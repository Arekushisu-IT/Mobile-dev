const normalizeBaseUrl = (value) => (value || '').replace(/\/+$/, '');

export function getApiBaseUrl() {
  const androidBaseUrl = normalizeBaseUrl(import.meta.env.VITE_ANDROID_API_BASE_URL);
  const defaultBaseUrl = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
  const isAndroidWebView = /Android/i.test(navigator.userAgent) && window.location.hostname === 'localhost';

  if (isAndroidWebView && androidBaseUrl) {
    return androidBaseUrl;
  }

  return defaultBaseUrl || 'http://localhost:8081/api';
}

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || 'Request failed.');
  }

  return payload;
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  return parseResponse(response);
}
