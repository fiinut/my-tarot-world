const PROVIDER_STORAGE = 'llm_provider';
const GEMINI_KEY_STORAGE = 'gemini_api_key';
const OPENAI_KEY_STORAGE = 'openai_api_key';
const GEMINI_MODEL_STORAGE = 'gemini_model';
const OPENAI_MODEL_STORAGE = 'openai_model';

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';

export const getProvider = () => {
  const p = localStorage.getItem(PROVIDER_STORAGE);
  return p === 'openai' ? 'openai' : 'gemini';
};

export const saveProvider = (provider) => {
  localStorage.setItem(PROVIDER_STORAGE, provider === 'openai' ? 'openai' : 'gemini');
};

const keyStorageFor = (provider) =>
  provider === 'openai' ? OPENAI_KEY_STORAGE : GEMINI_KEY_STORAGE;

const modelStorageFor = (provider) =>
  provider === 'openai' ? OPENAI_MODEL_STORAGE : GEMINI_MODEL_STORAGE;

export const getApiKey = (provider = getProvider()) =>
  localStorage.getItem(keyStorageFor(provider)) || '';

export const saveApiKey = (key, provider = getProvider()) =>
  localStorage.setItem(keyStorageFor(provider), (key || '').trim());

export const clearApiKey = (provider = getProvider()) =>
  localStorage.removeItem(keyStorageFor(provider));

export const getModel = (provider = getProvider()) => {
  const saved = localStorage.getItem(modelStorageFor(provider));
  if (saved && saved.trim()) return saved.trim();
  return provider === 'openai' ? DEFAULT_OPENAI_MODEL : DEFAULT_GEMINI_MODEL;
};

export const saveModel = (model, provider = getProvider()) => {
  const clean = (model || '').trim();
  const fallback = provider === 'openai' ? DEFAULT_OPENAI_MODEL : DEFAULT_GEMINI_MODEL;
  localStorage.setItem(modelStorageFor(provider), clean || fallback);
};

export const hasAnyApiKey = () =>
  Boolean(getApiKey('gemini').trim() || getApiKey('openai').trim());

async function callGeminiProvider(prompt) {
  const apiKey = getApiKey('gemini');
  if (!apiKey) throw new Error('NO_API_KEY');

  const model = getModel('gemini').replace(/^models\//, '');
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
    throw new Error(err?.error?.message || `Gemini HTTP ${res.status}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function callOpenAIProvider(prompt) {
  const apiKey = getApiKey('openai');
  if (!apiKey) throw new Error('NO_API_KEY');

  const model = getModel('openai');
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `OpenAI HTTP ${res.status}`);
  }

  const data = await res.json();
  return data?.choices?.[0]?.message?.content || '';
}

export async function callGemini(prompt) {
  const provider = getProvider();
  if (provider === 'openai') {
    return callOpenAIProvider(prompt);
  }
  return callGeminiProvider(prompt);
}
