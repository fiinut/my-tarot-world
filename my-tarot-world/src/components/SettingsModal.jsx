import { useState } from 'preact/hooks';
import { X, Eye, EyeOff, Trash2, Check } from 'lucide-preact';
import { getApiKey, saveApiKey, clearApiKey } from '../utils/gemini';

export function SettingsModal({ open, onClose, onSaved }) {
  const [key, setKey] = useState(getApiKey());
  const [show, setShow] = useState(false);

  if (!open) return null;

  const handleSave = () => {
    saveApiKey(key);
    onSaved?.(Boolean(key.trim()));
    onClose();
  };

  const handleClear = () => {
    clearApiKey();
    setKey('');
    onSaved?.(false);
  };

  return (
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div class="w-full max-w-md rounded-2xl border border-purple-500/30 bg-slate-900 p-5 shadow-2xl">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-amber-300">ตั้งค่า Gemini API Key</h2>
          <button onClick={onClose} class="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X class="h-5 w-5" />
          </button>
        </div>

        <p class="mb-3 text-xs leading-relaxed text-slate-400">
          คีย์จะถูกเก็บไว้ใน <code class="text-purple-300">localStorage</code> ของเบราว์เซอร์เครื่องนี้เท่านั้น
          ขอรับคีย์ฟรีได้ที่{' '}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" class="text-amber-300 underline">
            Google AI Studio
          </a>
        </p>

        <div class="relative mb-4">
          <input
            type={show ? 'text' : 'password'}
            value={key}
            onInput={(e) => setKey(e.currentTarget.value)}
            placeholder="AIza..."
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

        <div class="flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={handleClear}
            class="flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10"
          >
            <Trash2 class="h-3.5 w-3.5" /> ล้างคีย์
          </button>
          <div class="flex gap-2">
            <button onClick={onClose} class="rounded-xl px-4 py-2 text-xs text-slate-300 hover:bg-slate-800">
              ยกเลิก
            </button>
            <button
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
