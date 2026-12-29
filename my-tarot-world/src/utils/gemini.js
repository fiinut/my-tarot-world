const API_KEY_STORAGE = 'gemini_api_key';

export const getApiKey = () => localStorage.getItem(API_KEY_STORAGE) || '';
export const saveApiKey = (key) => localStorage.setItem(API_KEY_STORAGE, key.trim());
export const clearApiKey = () => localStorage.removeItem(API_KEY_STORAGE);

export async function callGemini(prompt) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('NO_API_KEY');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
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
