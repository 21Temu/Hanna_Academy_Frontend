import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Bot, BookOpen, FileText, Loader2, Send, Sparkles } from 'lucide-react';
import api from '../api/client';

type Role = 'student' | 'teacher';
type Tool = 'chat' | 'lesson_plan' | 'exam_draft';
type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const teacherTools: { id: Tool; title: string; description: string }[] = [
  {
    id: 'chat',
    title: 'Ask Hanna AI',
    description: 'Discuss teaching, learning, and classroom ideas.',
  },
  {
    id: 'lesson_plan',
    title: 'Lesson plan',
    description: 'Draft objectives, activities, and assessment.',
  },
  {
    id: 'exam_draft',
    title: 'Exam draft',
    description: 'Create draft questions with a reviewable answer key.',
  },
];

function getErrorMessage(error: any) {
  const detail = error.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  return 'The AI assistant could not complete your request. Please try again.';
}

export default function AIAssistant({ role }: { role: Role }) {
  const [tool, setTool] = useState<Tool>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');

  if (
    !localStorage.getItem('access_token')
    || localStorage.getItem('user_role') !== role
  ) {
    return <Navigate to="/login" replace />;
  }

  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = input.trim();
    if (!content || isSending) return;

    const requestMessages = [...messages, { role: 'user' as const, content }].slice(-12);
    setMessages(requestMessages);
    setInput('');
    setError('');
    setIsSending(true);

    try {
      const response = await api.post('/auth/ai/assistant/', {
        tool,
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

  const currentTool = teacherTools.find(item => item.id === tool);
  const inputPlaceholder = role === 'student'
    ? 'Ask about a subject or concept you are studying…'
    : tool === 'lesson_plan'
      ? 'Include subject, grade level, learning goal, and lesson duration…'
      : tool === 'exam_draft'
        ? 'Include subject, grade level, topics, and question types…'
        : 'Ask a teaching or learning question…';

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-blue-50 p-3 text-blue-700">
            <Sparkles size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Hanna Academy
            </p>
            <h1 className="mt-1 text-3xl font-black text-slate-900">AI Assistant</h1>
            <p className="mt-2 text-sm text-slate-500">
              {role === 'student'
                ? 'Get clear explanations and supportive study guidance.'
                : 'Ask for teaching support or prepare lesson and exam drafts.'}
            </p>
            {role === 'student' && (
              <p className="mt-2 max-w-2xl text-xs text-slate-400">
                When available, relevant text from PDFs in your active enrolled courses
                is sent to Groq to help answer your question. Scanned or encrypted PDFs
                may not be readable.
              </p>
            )}
          </div>
        </div>

        {role === 'teacher' && (
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {teacherTools.map(item => {
              const Icon = item.id === 'lesson_plan'
                ? BookOpen
                : item.id === 'exam_draft'
                  ? FileText
                  : Bot;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTool(item.id);
                    setMessages([]);
                    setError('');
                  }}
                  aria-pressed={tool === item.id}
                  className={`rounded-2xl border p-4 text-left transition ${
                    tool === item.id
                      ? 'border-blue-300 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm font-bold">
                    <Icon size={17} /> {item.title}
                  </span>
                  <span className="mt-2 block text-xs text-slate-500">{item.description}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      <section className="flex min-h-[60vh] flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900">
            {role === 'student' ? 'Study assistant' : currentTool?.title}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            AI can make mistakes. Review generated content and do not share passwords or sensitive personal information.
          </p>
        </div>

        <div
          className="flex-1 space-y-4 overflow-y-auto p-5"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
          {messages.length === 0 && (
            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
                <Bot size={28} />
              </div>
              <p className="mt-4 font-bold text-slate-800">
                {role === 'student' ? 'What would you like to learn?' : 'What are you working on?'}
              </p>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                {role === 'student'
                  ? 'Ask a question and Hanna AI will help you understand the idea step by step.'
                  : 'Describe your class, lesson, or assessment needs to get started.'}
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <article
              key={`${message.role}-${index}`}
              className={`max-w-[90%] rounded-2xl p-4 text-sm leading-relaxed ${
                message.role === 'user'
                  ? 'ml-auto bg-blue-600 text-white'
                  : 'mr-auto border border-slate-100 bg-slate-50 text-slate-800'
              }`}
            >
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wide opacity-70">
                {message.role === 'user' ? 'You' : 'Hanna AI'}
              </p>
              <p className="whitespace-pre-wrap">{message.content}</p>
            </article>
          ))}

          {isSending && (
            <div className="flex items-center gap-2 text-sm text-slate-500" role="status">
              <Loader2 className="animate-spin" size={16} />
              Hanna AI is preparing a response…
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="mx-5 mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={submitMessage} className="border-t border-slate-100 p-4 sm:p-5">
          <label htmlFor="ai-message" className="sr-only">Your message</label>
          <div className="flex items-end gap-3">
            <textarea
              id="ai-message"
              rows={3}
              maxLength={4000}
              value={input}
              onChange={event => setInput(event.target.value)}
              placeholder={inputPlaceholder}
              className="min-h-20 flex-1 resize-y rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSending ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <p className="mt-2 text-right text-[11px] text-slate-400">{input.length}/4000</p>
        </form>
      </section>
    </div>
  );
}
