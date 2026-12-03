import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bot, ExternalLink, Loader2, Send, Sparkles, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/client';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

function getErrorMessage(error: any) {
  const detail = error.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  return 'The AI assistant could not complete your request. Please try again.';
}

export default function FloatingAssistant() {
  const role = localStorage.getItem('user_role');
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isAuthenticated = (role === 'student' || role === 'teacher')
    && Boolean(localStorage.getItem('access_token'));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  if (location.pathname === `/${role}/ai`) {
    return null;
  }

  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = input.trim();
    if (!content || isSending || !isAuthenticated) return;

    const requestMessages = [...messages, { role: 'user' as const, content }].slice(-12);
    setMessages(requestMessages);
    setInput('');
    setError('');
    setIsSending(true);

    try {
      const response = await api.post('/auth/ai/assistant/', {
        tool: 'chat',
        messages: requestMessages,
      });
      setMessages(current => [
        ...current,
        { role: 'assistant' as const, content: response.data.reply },
      ].slice(-24));
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="hanna-bot fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-3">
      {isOpen && (
        <section
          className="hanna-chat flex w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[1.5rem] border border-blue-100 bg-white shadow-2xl shadow-slate-900/20"
          aria-label="Hanna AI chat"
          aria-live="polite"
        >
          <header className="flex items-center justify-between bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/20 bg-white/15">
                <Bot size={23} />
              </span>
              <div>
                <p className="flex items-center gap-1.5 text-sm font-extrabold">
                  Hanna AI <Sparkles size={13} className="text-amber-200" />
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-blue-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  Your learning companion
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Hanna AI chat"
              className="rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <X size={18} />
            </button>
          </header>

          <div className="hanna-chat__messages flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-gradient-to-b from-slate-50 to-white p-4">
            {messages.length === 0 && (
              <div className="my-auto flex flex-col items-center px-3 py-5 text-center">
                <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 shadow-inner">
                  <Sparkles size={25} />
                </div>
                <p className="text-sm font-extrabold text-slate-800">What can I help you learn?</p>
                <p className="mt-1.5 text-xs leading-5 text-slate-500">
                  Ask a question and I&apos;ll help you work through it.
                </p>
                {!isAuthenticated && (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    Sign in to chat
                  </Link>
                )}
              </div>
            )}

            {messages.map((message, index) => (
              <article
                key={`${message.role}-${index}`}
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  message.role === 'user'
                    ? 'ml-auto rounded-br-md bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                    : 'mr-auto rounded-bl-md border border-slate-100 bg-white text-slate-700 shadow-sm'
                }`}
              >
                <p className="mb-1 text-[9px] font-black uppercase tracking-wider opacity-60">
                  {message.role === 'user' ? 'You' : 'Hanna AI'}
                </p>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </article>
            ))}

            {isSending && (
              <div className="mr-auto flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-100 bg-white px-3.5 py-2.5 text-xs text-slate-500 shadow-sm" role="status">
                <Loader2 className="animate-spin text-blue-600" size={14} />
                Hanna is thinking...
              </div>
            )}
            {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
            <div ref={messagesEndRef} />
          </div>

          {isAuthenticated ? (
            <form onSubmit={submitMessage} className="border-t border-slate-100 bg-white p-3">
              <label htmlFor="hanna-chat-message" className="sr-only">Your message</label>
              <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 pl-3 transition focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100">
                <textarea
                  id="hanna-chat-message"
                  rows={1}
                  maxLength={4000}
                  value={input}
                  onChange={event => setInput(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder="Message Hanna AI..."
                  className="max-h-24 min-h-9 flex-1 resize-y border-0 bg-transparent py-2 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  aria-label="Send message"
                  className="mb-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isSending ? <Loader2 className="animate-spin" size={15} /> : <Send size={15} />}
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between px-1">
                <span className="text-[10px] text-slate-400">Enter to send · Shift+Enter for a new line</span>
                <Link
                  to={`/${role}/ai`}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:text-blue-800"
                >
                  Full chat <ExternalLink size={10} />
                </Link>
              </div>
            </form>
          ) : isOpen && messages.length > 0 ? (
            <div className="border-t border-slate-100 p-3 text-center text-xs text-slate-500">
              <Link to="/login" onClick={() => setIsOpen(false)} className="font-bold text-blue-600 hover:underline">
                Sign in to continue chatting
              </Link>
            </div>
          ) : null}
        </section>
      )}

      <div className="flex items-end gap-3">
        {!isOpen && (
          <span className="hanna-bot__bubble">
            <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-blue-600">
              <Sparkles size={12} /> Hanna AI
            </span>
            <span className="mt-1 block text-xs font-semibold text-slate-700">Need a hand? Let&apos;s talk.</span>
          </span>
        )}
        <button
          type="button"
          onClick={() => setIsOpen(open => !open)}
          aria-label={isOpen ? 'Close Hanna AI chat' : 'Open Hanna AI chat'}
          aria-expanded={isOpen}
          className="hanna-bot__button"
        >
          <span className="hanna-bot__halo" />
          <TeachingRobotIcon />
          <span className="hanna-bot__legs"><i /><i /></span>
          <span className="hanna-bot__status" />
        </button>
      </div>
    </div>
  );
}

function TeachingRobotIcon() {
  return (
    <svg
      className="hanna-bot__icon"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="robot-shell" x1="15" y1="18" x2="49" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fffdf7" />
          <stop offset=".62" stopColor="#fff1d2" />
          <stop offset="1" stopColor="#e9bd73" />
        </linearGradient>
        <linearGradient id="robot-cap" x1="10" y1="6" x2="54" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1e3a8a" />
          <stop offset=".55" stopColor="#312e81" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
        <linearGradient id="robot-visor" x1="19" y1="28" x2="45" y2="43" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0f1f49" />
          <stop offset="1" stopColor="#25205f" />
        </linearGradient>
        <linearGradient id="robot-book" x1="20" y1="47" x2="44" y2="59" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f0fdfa" />
          <stop offset="1" stopColor="#99f6e4" />
        </linearGradient>
      </defs>
      <path d="M32 2.5 54 11l-22 9L10 11l22-8.5Z" fill="url(#robot-cap)" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M15 13v4.5c0 3.1 7.6 5.5 17 5.5s17-2.4 17-5.5V13l-17 7-17-7Z" fill="#f6d884" stroke="#fff7df" strokeWidth="1.4" />
      <path d="M50.5 12.5v12" stroke="#f6d884" strokeWidth="2" strokeLinecap="round" />
      <circle cx="50.5" cy="26.5" r="2.7" fill="#f6d884" stroke="#fff" strokeWidth="1" />
      <path d="m32 7 2.1 2.8 3.4.3-2.5 2.4.7 3.3-3.7-1.7-3.7 1.7.7-3.3-2.5-2.4 3.4-.3L32 7Z" fill="#f6d884" />
      <rect x="9" y="28" width="8" height="13" rx="4" fill="#5eead4" stroke="#ecfeff" strokeWidth="1.3" />
      <rect x="47" y="28" width="8" height="13" rx="4" fill="#5eead4" stroke="#ecfeff" strokeWidth="1.3" />
      <rect x="14" y="20" width="36" height="36" rx="13" fill="url(#robot-shell)" stroke="#fff5db" strokeWidth="1.6" />
      <path d="M19 31c0-2.2 1.8-4 4-4h18c2.2 0 4 1.8 4 4v7c0 2.2-1.8 4-4 4H23c-2.2 0-4-1.8-4-4v-7Z" fill="url(#robot-visor)" />
      <path d="M22 33.5c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5-1.1 2.5-2.5 2.5-2.5-1.1-2.5-2.5Z" fill="#67e8f9" />
      <path d="M37 33.5c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5-1.1 2.5-2.5 2.5-2.5-1.1-2.5-2.5Z" fill="#67e8f9" />
      <circle cx="24.5" cy="33.5" r=".8" fill="#fff" />
      <circle cx="39.5" cy="33.5" r=".8" fill="#fff" />
      <path d="M27.5 38c1.3 1.2 2.8 1.8 4.5 1.8s3.2-.6 4.5-1.8" stroke="#99f6e4" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M18 48.5c4.8-.9 9.5.1 14 3.1 4.5-3 9.2-4 14-3.1v9.2c-4.8-.9-9.5.1-14 3.1-4.5-3-9.2-4-14-3.1v-9.2Z" fill="url(#robot-book)" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M32 51.7v9.1M22 52.5c2.4.1 4.5.6 6.4 1.5M42 52.5c-2.4.1-4.5.6-6.4 1.5" stroke="#0f766e" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
