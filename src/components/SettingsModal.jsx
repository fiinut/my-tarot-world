import { useState, useEffect } from 'preact/hooks';
import { X, Eye, EyeOff, Trash2, Check } from 'lucide-preact';
import {
  getProvider,
  saveProvider,
  getApiKey,
  saveApiKey,
  clearApiKey,
  getModel,
  saveModel,
  hasAnyApiKey,
} from '../utils/gemini';

export function SettingsModal({ open, onClose, onSaved }) {
  const [provider, setProvider] = useState(getProvider());
  const [key, setKey] = useState(getApiKey(getProvider()));
  const [model, setModel] = useState(getModel(getProvider()));
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!open) return;
    const currentProvider = getProvider();
    setProvider(currentProvider);
    setKey(getApiKey(currentProvider));
    setModel(getModel(currentProvider));
    setShow(false);
  }, [open]);

  if (!open) return null;

  const handleProviderChange = (nextProvider) => {
    setProvider(nextProvider);
    setKey(getApiKey(nextProvider));
    setModel(getModel(nextProvider));
    setShow(false);
  };

  const handleSave = () => {
    saveProvider(provider);
    saveApiKey(key, provider);
    saveModel(model, provider);
    onSaved?.(hasAnyApiKey());
    onClose();
  };

  const handleClear = () => {
    clearApiKey(provider);
    setKey('');
    onSaved?.(hasAnyApiKey());
  };

  const isOpenAI = provider === 'openai';

  return (
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div class="w-full max-w-md rounded-2xl border border-purple-500/30 bg-slate-900 p-5 shadow-2xl">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-amber-300">ตั้งค่า AI Provider & API Key</h2>
          <button onClick={onClose} class="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X class="h-5 w-5" />
          </button>
        </div>

        {/* Provider Switcher */}
        <div class="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => handleProviderChange('gemini')}
            class={`rounded-lg py-2 text-xs font-medium transition ${
              !isOpenAI ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Gemini API
          </button>
          <button
            type="button"
            onClick={() => handleProviderChange('openai')}
            class={`rounded-lg py-2 text-xs font-medium transition ${
              isOpenAI ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            OpenAI (ChatGPT)
          </button>
        </div>

        <p class="mb-3 text-xs leading-relaxed text-slate-400">
          คีย์และโมเดลของแต่ละค่ายจะแยกเก็บใน <code class="text-purple-300">localStorage</code> ของเบราว์เซอร์เครื่องนี้เท่านั้น
          {!isOpenAI ? (
            <>
              {' '}ขอรับคีย์ได้ที่{' '}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" class="text-amber-300 underline">
                Google AI Studio
              </a>
            </>
          ) : (
            <>
              {' '}ขอรับคีย์ได้ที่{' '}
              <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" class="text-amber-300 underline">
                OpenAI Platform
              </a>
            </>
          )}
        </p>

        <label class="mb-1 block text-xs text-slate-300">
          {isOpenAI ? 'OpenAI API Key' : 'Gemini API Key'}
        </label>
        <div class="relative mb-3">
          <input
            type={show ? 'text' : 'password'}
            value={key}
            onInput={(e) => setKey(e.currentTarget.value)}
            placeholder={isOpenAI ? 'sk-...' : 'AIza...'}
            class="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-3 pr-10 text-sm text-white focus:border-purple-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            {show ? <EyeOff class="h-4 w-4" /> : <Eye class="h-4 w-4" />}
          </button>
        </div>

        <label class="mb-1 block text-xs text-slate-300">Model</label>
        <input
          type="text"
          value={model}
          onInput={(e) => setModel(e.currentTarget.value)}
          placeholder={isOpenAI ? 'gpt-4o-mini' : 'gemini-3.5-flash-lite'}
          class="mb-4 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-purple-400 focus:outline-none"
        />

        <div class="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleClear}
            class="flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10"
          >
            <Trash2 class="h-3.5 w-3.5" /> ล้างคีย์ค่ายนี้
          </button>
          <div class="flex gap-2">
            <button type="button" onClick={onClose} class="rounded-xl px-4 py-2 text-xs text-slate-300 hover:bg-slate-800">
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSave}
              class="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-medium text-white hover:bg-purple-500"
            >
              <Check class="h-3.5 w-3.5" /> บันทึก
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
