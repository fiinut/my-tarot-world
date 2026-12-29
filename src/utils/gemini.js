const API_KEY_STORAGE = 'gemini_api_key';
const MODEL_STORAGE = 'gemini_model';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export const getApiKey = () => localStorage.getItem(API_KEY_STORAGE) || '';
export const saveApiKey = (key) => localStorage.setItem(API_KEY_STORAGE, key.trim());
export const clearApiKey = () => localStorage.removeItem(API_KEY_STORAGE);

export const getModel = () => localStorage.getItem(MODEL_STORAGE) || DEFAULT_MODEL;
export const saveModel = (model) => localStorage.setItem(MODEL_STORAGE, (model || '').trim() || DEFAULT_MODEL);

export async function callGemini(prompt) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('NO_API_KEY');
  }

  const model = getModel().replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP ${res.status}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}
