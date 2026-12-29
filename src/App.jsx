import { useState, useMemo } from 'preact/hooks';
import { Settings, Sparkles, BookOpen, Plus, Trash2, Compass, Download, Upload, Search } from 'lucide-preact';
import { TAROT_CARDS } from './data/tarotCards';
import { callGemini, getApiKey } from './utils/gemini';
import { SettingsModal } from './components/SettingsModal';

const HISTORY_KEY = 'my_tarot_world_history_v1';

const loadHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
};

export function App() {
  const [mode, setMode] = useState('study');
  const [question, setQuestion] = useState('');
  const [search, setSearch] = useState('');
  const [interpretation, setInterpretation] = useState('');
  const [slots, setSlots] = useState([{ id: 1, position: 'คำตอบหลัก', card: 'The Fool', reversed: false }]);
  const [result, setResult] = useState('');
  const [spreadAdvice, setSpreadAdvice] = useState('');
  const [history, setHistory] = useState(loadHistory);
  const [loading, setLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasKey, setHasKey] = useState(Boolean(getApiKey()));

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TAROT_CARDS;
    return TAROT_CARDS.filter((c) => c.name.toLowerCase().includes(q) || c.th.toLowerCase().includes(q));
  }, [search]);

  const addSlot = () => {
    if (slots.length >= 10) return;
    setSlots([...slots, { id: Date.now(), position: `ไพ่ใบที่ ${slots.length + 1}`, card: 'The Magician', reversed: false }]);
  };

  const removeSlot = (id) => {
    if (slots.length <= 1) return;
    setSlots(slots.filter((s) => s.id !== id));
  };

  const updateSlot = (id, patch) => {
    setSlots(slots.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const saveEntry = (text) => {
    const entry = {
      id: Date.now(),
      date: new Date().toISOString(),
      mode,
      question,
      slots,
      interpretation: mode === 'study' ? interpretation : '',
      result: text,
    };
    const next = [entry, ...history].slice(0, 100);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  };

  const exportHistory = () => {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-tarot-world-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importHistory = (e) => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]'));
        if (Array.isArray(parsed)) {
          setHistory(parsed);
          localStorage.setItem(HISTORY_KEY, JSON.stringify(parsed));
        }
      } catch {
        setResult('ไฟล์ JSON ไม่ถูกต้อง');
      }
    };
    reader.readAsText(file);
  };

  const handleError = (err) => {
    if (err.message === 'NO_API_KEY') {
      setSettingsOpen(true);
    } else {
      setResult(`เกิดข้อผิดพลาด: ${err.message}`);
    }
  };

  const askSpreadAdvisor = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setSpreadAdvice('');
    try {
      const prompt = `คุณเป็นครูสอนไพ่ทาโร่ต์ วิเคราะห์คำถามนี้: "${question}"
แนะนำเป็นภาษาไทยแบบกระชับ:
1. ชื่อรูปแบบ Spread ที่เหมาะ
2. จำนวนไพ่ที่ควรเปิด
3. คำถามประจำตำแหน่งไพ่แต่ละใบ`;
      const text = await callGemini(prompt);
      setSpreadAdvice(text);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const submitToAI = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setResult('');
    const cardsSummary = slots
      .map((s, i) => `${i + 1}. [${s.position}] ${s.card} (${s.reversed ? 'กลับหัว / Reversed' : 'ตั้งตรง / Upright'})`)
      .join('
');

    try {
      const prompt =
        mode === 'study'
          ? `คุณเป็นครูสอนอ่านไพ่ทาโร่ต์ ตรวจการตีความของนักเรียนเป็นภาษาไทย
คำถาม: ${question}
ไพ่ที่เปิดได้:
${cardsSummary}
การตีความของนักเรียน: ${interpretation}

ให้ตอบเป็นหัวข้อชัดเจน:
- คะแนนความแม่นยำ (คิดเป็น %)
- จุดเด่นที่อ่านได้ดี
- จุดที่ควรปรับปรุง
- การตีความเพิ่มเติมตามหลักทาโร่ต์ที่ถูกต้อง`
          : `คุณเป็นนักอ่านไพ่ทาโร่ต์ที่อบอุ่นและลึกซึ้ง ทำนายเป็นภาษาไทย
คำถาม: ${question}
ไพ่ที่เปิดได้:
${cardsSummary}

ให้ตอบเป็นหัวข้อชัดเจน:
- ภาพรวมคำทำนาย
- ความหมายไพ่แต่ละตำแหน่ง
- คำแนะนำและบทสรุป`;

      const text = await callGemini(prompt);
      setResult(text);
      saveEntry(text);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div class="min-h-screen bg-gradient-to-b from-slate-950 via-purple-950/30 to-slate-950 px-4 py-6 sm:py-10">
      <div class="mx-auto max-w-3xl space-y-6">
        <header class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-xl font-bold text-amber-300 sm:text-2xl">My Tarot World</h1>
            <p class="text-xs text-slate-400 sm:text-sm">ฝึกอ่านไพ่ทาโร่ต์และทำนายด้วย AI (Preact)</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              onClick={exportHistory}
              class="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs hover:border-amber-400"
            >
              <Download class="h-3.5 w-3.5" /> Export
            </button>
            <label class="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs hover:border-amber-400">
              <Upload class="h-3.5 w-3.5" /> Import
              <input type="file" accept="application/json" onChange={importHistory} class="hidden" />
            </label>
            <button
              onClick={() => setSettingsOpen(true)}
              class="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium hover:border-purple-400"
            >
              <span class={`h-2 w-2 rounded-full ${hasKey ? 'bg-emerald-400' : 'bg-red-400'}`} />
              <Settings class="h-4 w-4" /> ตั้งค่า API
            </button>
          </div>
        </header>

        <div class="grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-1.5">
          <button
            onClick={() => setMode('study')}
            class={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition ${
              mode === 'study' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen class="h-4 w-4" /> โหมดฝึกอ่าน
          </button>
          <button
            onClick={() => setMode('reading')}
            class={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition ${
              mode === 'reading' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles class="h-4 w-4" /> โหมดทำนาย
          </button>
        </div>

        <section class="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
          <label class="block text-sm font-medium text-amber-200">คำถามของคุณ</label>
          <textarea
            rows={2}
            value={question}
            onInput={(e) => setQuestion(e.currentTarget.value)}
            placeholder="เช่น ช่วง 3 เดือนนี้การงานจะเป็นอย่างไร?"
            class="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm focus:border-purple-400 focus:outline-none"
          />
          <button
            onClick={askSpreadAdvisor}
            disabled={loading || !question.trim()}
            class="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50 sm:w-auto sm:px-4"
          >
            <Compass class="h-4 w-4" /> ให้ AI แนะนำวิธีเปิดไพ่ (Spread)
          </button>
          {spreadAdvice && (
            <div class="whitespace-pre-wrap rounded-xl border border-amber-500/20 bg-slate-950/80 p-3 text-xs leading-relaxed text-slate-200">
              {spreadAdvice}
            </div>
          )}
        </section>

        <section class="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-medium text-amber-200">ไพ่ที่เปิดได้ ({slots.length}/10)</h2>
            <div class="flex items-center gap-2">
              <div class="relative">
                <Search class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onInput={(e) => setSearch(e.currentTarget.value)}
                  placeholder="กรองชื่อไพ่..."
                  class="rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-2.5 text-xs focus:border-purple-400 focus:outline-none"
                />
              </div>
              <button
                onClick={addSlot}
                class="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs hover:bg-slate-700"
              >
                <Plus class="h-3.5 w-3.5" /> เพิ่มไพ่
              </button>
            </div>
          </div>

          <div class="space-y-2.5">
            {slots.map((slot) => (
              <div
                key={slot.id}
                class="grid grid-cols-1 gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:grid-cols-12 sm:items-center"
              >
                <input
                  value={slot.position}
                  onInput={(e) => updateSlot(slot.id, { position: e.currentTarget.value })}
                  placeholder="ตำแหน่งไพ่"
                  class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs sm:col-span-4"
                />
                <select
                  value={slot.card}
                  onChange={(e) => updateSlot(slot.id, { card: e.currentTarget.value })}
                  class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs sm:col-span-5"
                >
                  {filteredCards.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.th})
                    </option>
                  ))}
                </select>
                <div class="flex items-center justify-between gap-2 sm:col-span-3">
                  <button
                    onClick={() => updateSlot(slot.id, { reversed: !slot.reversed })}
                    class={`flex-1 rounded-lg border px-2 py-2 text-xs ${
                      slot.reversed
                        ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    }`}
                  >
                    {slot.reversed ? 'กลับหัว' : 'ตั้งตรง'}
                  </button>
                  {slots.length > 1 && (
                    <button
                      onClick={() => removeSlot(slot.id)}
                      class="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-red-300"
                    >
                      <Trash2 class="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {mode === 'study' && (
          <section class="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <label class="block text-sm font-medium text-amber-200">คำตีความของคุณ</label>
            <textarea
              rows={4}
              value={interpretation}
              onInput={(e) => setInterpretation(e.currentTarget.value)}
              placeholder="พิมพ์ความเข้าใจของคุณต่อหน้าไพ่นี้..."
              class="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm focus:border-purple-400 focus:outline-none"
            />
          </section>
        )}

        <button
          onClick={submitToAI}
          disabled={loading || !question.trim()}
          class="w-full rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50"
        >
          {loading
            ? 'กำลังให้ AI วิเคราะห์...'
            : mode === 'study'
              ? 'ส่งตรวจความแม่นยำ (%)'
              : 'ให้ AI ทำนายไพ่'}
        </button>

        {result && (
          <section class="whitespace-pre-wrap rounded-2xl border border-purple-500/30 bg-slate-900/90 p-5 text-sm leading-relaxed text-slate-100">
            {result}
          </section>
        )}

        {history.length > 0 && (
          <section class="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <h2 class="text-sm font-medium text-amber-200">ประวัติล่าสุด ({history.length})</h2>
            <div class="space-y-2">
              {history.slice(0, 5).map((item) => (
                <div key={item.id} class="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
                  <div class="flex items-center justify-between text-slate-400">
                    <span>{item.mode === 'study' ? 'โหมดฝึกอ่าน' : 'โหมดทำนาย'}</span>
                    <span>{new Date(item.date).toLocaleString('th-TH')}</span>
                  </div>
                  <p class="mt-1 font-medium text-slate-200">{item.question}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} onSaved={setHasKey} />
    </div>
  );
}
