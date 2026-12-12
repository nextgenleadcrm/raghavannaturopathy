import { useEffect, useRef, useState } from 'react';

// Chat widget. Only mounted when PUBLIC_CHAT_ENABLED is "true" (see BaseLayout.astro).
// Messages go to /api/chat (or PUBLIC_CHAT_ENDPOINT), which forwards them to n8n.
type Msg = { role: 'bot' | 'user'; text: string };

const ENDPOINT: string = import.meta.env.PUBLIC_CHAT_ENDPOINT || '/api/chat';
const GREETING =
  'नमस्ते! मैं राघवन नेचुरोपैथी की सहायक हूँ। आप हिंदी या English में पूछ सकते हैं। यह सामान्य जानकारी है, चिकित्सा सलाह नहीं। किसी भी दवा या उपचार को बदलने से पहले अपने डॉक्टर से बात करें। आपात स्थिति में तुरंत नज़दीकी अस्पताल जाएं।';

function getSessionId(): string {
  const key = 'raghavan-chat-session';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ role: 'bot', text: GREETING }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setBusy(true);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId: getSessionId() }),
      });
      const data = await res.json().catch(() => ({}));
      setMessages((m) => [
        ...m,
        { role: 'bot', text: typeof data.reply === 'string' ? data.reply : 'कृपया बाद में फिर से प्रयास करें।' },
      ]);
    } catch {
      setMessages((m) => [...m, { role: 'bot', text: 'कनेक्शन में समस्या है। कृपया बाद में फिर से प्रयास करें।' }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-24 right-4 z-50 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      {open && (
        <section
          aria-label="राघवन चैट"
          className="flex h-[480px] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
        >
          <header className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <p className="text-sm font-bold">राघवन सहायक</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="चैट बंद करें"
              className="rounded px-2 py-1 text-lg leading-none hover:bg-white/10"
            >
              ×
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f7fbfe] p-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <p
                  className={
                    m.role === 'user'
                      ? 'max-w-[85%] rounded-lg bg-navy px-3 py-2 text-sm text-white'
                      : 'max-w-[85%] rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-title'
                  }
                >
                  {m.text}
                </p>
              </div>
            ))}
            {busy && <p className="text-xs text-body">जवाब लिखा जा रहा है…</p>}
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-gray-200 p-3">
            <label className="sr-only" htmlFor="chat-input">
              अपना सवाल लिखें
            </label>
            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              placeholder="अपना सवाल लिखें…"
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm text-title focus:border-navy focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="rounded-md bg-navy px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
            >
              भेजें
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="rounded-full bg-navy px-5 py-3 text-sm font-bold text-white shadow-lg hover:bg-navy-hover"
      >
        {open ? 'बंद करें' : 'सवाल पूछें'}
      </button>
    </div>
  );
}
