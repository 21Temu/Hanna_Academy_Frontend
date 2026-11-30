import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Clock,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Sparkles,
  FileCheck2,
  Layers,
} from 'lucide-react';
import api from '../../api/client';

export default function ExamRoom() {
  const location = useLocation();
  const navigate = useNavigate();
  const exam = location.state?.exam; // Get exam passed from the previous page

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(exam ? exam.duration_minutes * 60 : 0);
  const [result, setResult] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alertConfig, setAlertConfig] = useState<any>(null);

  // Redirect if no exam is passed
  useEffect(() => {
    if (!exam) navigate('/student/exams');
  }, [exam, navigate]);

  // Timer logic
  useEffect(() => {
    if (!exam || result) return;
    if (timeLeft <= 0) { submitExam(); return; }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [exam, timeLeft, result]);

  const submitExam = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await api.post(`/exams/${exam.id}/submit/`, { answers });
      setResult(res.data);
    } catch (err) {
      setAlertConfig({ title: 'Error', msg: 'Failed to submit.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;

  if (!exam) return null;

  let qCount = 0;
  const totalQuestions = exam.sections.reduce((a: any, s: any) => a + s.questions.length, 0);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-slate-50 font-sans text-slate-900">
      {/* EXAM HEADER */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 px-4 py-3.5 shadow-sm backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-black tracking-tight text-slate-900 sm:text-lg">
                {exam.title}
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                {totalQuestions} Questions · {exam.sections.length}{' '}
                {exam.sections.length === 1 ? 'Section' : 'Sections'}
              </p>
            </div>
          </div>

          {!result && (
            <div
              className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-extrabold sm:text-sm ${
                timeLeft < 60
                  ? 'animate-pulse border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-blue-100 bg-blue-50 text-blue-700'
              }`}
            >
              <Clock size={16} />
              <span>{formatTime(timeLeft)}</span>
            </div>
          )}
        </div>
      </header>

      {/* EXAM BODY */}
      <div className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-8">
        {result ? (
          <div className="mx-auto mt-8 max-w-xl overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-slate-200/50">
            <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-blue-700 px-6 py-7 text-center text-white">
              <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-200">
                <Sparkles className="h-3 w-3" />
                <span>Exam Summary</span>
              </div>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-emerald-300 backdrop-blur-xs">
                <CheckCircle size={36} />
              </div>
            </div>

            <div className="p-8 text-center">
              <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                {result.status === 'PENDING' ? 'Pending Grading' : 'Exam Completed'}
              </h2>
              {result.status !== 'PENDING' && (
                <p className="my-4 text-5xl font-black tracking-tight text-blue-600">
                  {result.score}%
                </p>
              )}
              <button
                onClick={() => navigate('/student/exams')}
                className="mt-6 rounded-2xl bg-blue-600 px-6 py-3.5 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700"
              >
                Back to Exams
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8 pb-6">
            {exam.sections.map((sec: any) => (
              <section
                key={sec.id}
                className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/40"
              >
                <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-4">
                  <div className="flex items-center gap-2.5">
                    <Layers className="h-4 w-4 text-blue-600" />
                    <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                      {sec.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {sec.instructions} (+{sec.marks_per_question} / -{sec.negative_marks})
                  </p>
                </div>

                <div className="space-y-6 p-6">
                  {sec.questions.map((q: any) => {
                    qCount++;
                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-slate-200/70 bg-white p-4 transition hover:border-blue-100 sm:p-5"
                      >
                        <p className="mb-3.5 text-sm font-extrabold leading-6 text-slate-900 sm:text-base">
                          <span className="mr-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-lg bg-blue-50 px-1.5 text-xs font-black text-blue-700">
                            {qCount}
                          </span>
                          {q.text}
                        </p>

                        {q.question_type === 'MCQ' && (
                          <div className="space-y-2">
                            {['A', 'B', 'C', 'D'].map(o => {
                              const isSelected = answers[q.id] === o;
                              return (
                                <label
                                  key={o}
                                  className={`flex cursor-pointer items-center rounded-2xl border p-3.5 text-xs font-semibold transition sm:text-sm ${
                                    isSelected
                                      ? 'border-blue-300 bg-blue-50/80 text-blue-950 shadow-2xs'
                                      : 'border-slate-200/80 bg-slate-50/50 text-slate-700 hover:border-blue-200 hover:bg-white'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`q${q.id}`}
                                    value={o}
                                    checked={isSelected}
                                    onChange={() => setAnswers({ ...answers, [q.id]: o })}
                                    className="mr-3 accent-blue-600"
                                  />
                                  <span className="mr-1.5 font-extrabold text-slate-900">
                                    {o}.
                                  </span>
                                  {q[`option_${o.toLowerCase()}`]}
                                </label>
                              );
                            })}
                          </div>
                        )}

                        {q.question_type === 'TF' && (
                          <div className="flex gap-3.5">
                            {['True', 'False'].map(o => {
                              const isSelected = answers[q.id] === o;
                              return (
                                <label
                                  key={o}
                                  className={`flex-1 cursor-pointer rounded-2xl border p-3.5 text-center text-xs font-bold transition sm:text-sm ${
                                    isSelected
                                      ? 'border-blue-300 bg-blue-50/80 text-blue-950 shadow-2xs'
                                      : 'border-slate-200/80 bg-slate-50/50 text-slate-700 hover:border-blue-200 hover:bg-white'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`q${q.id}`}
                                    value={o}
                                    checked={isSelected}
                                    onChange={() => setAnswers({ ...answers, [q.id]: o })}
                                    className="mr-2 accent-blue-600"
                                  />
                                  {o}
                                </label>
                              );
                            })}
                          </div>
                        )}

                        {q.question_type === 'SHORT' && (
                          <input
                            type="text"
                            value={answers[q.id] || ''}
                            onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
                            placeholder="Answer here..."
                          />
                        )}

                        {q.question_type === 'ESSAY' && (
                          <textarea
                            rows={4}
                            value={answers[q.id] || ''}
                            onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}
                            className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
                            placeholder="Write essay..."
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* EXAM FOOTER */}
      {!result && (
        <footer className="sticky bottom-0 z-40 border-t border-slate-200/80 bg-white/95 px-4 py-3.5 shadow-lg backdrop-blur-md sm:px-8">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4">
            <button
              onClick={() =>
                setAlertConfig({
                  title: 'Cancel?',
                  msg: 'Progress lost.',
                  type: 'error',
                  onConfirm: () => navigate('/student/exams'),
                })
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              onClick={() =>
                setAlertConfig({
                  title: 'Submit?',
                  msg: 'Are you sure? You cannot change answers.',
                  type: 'warning',
                  onConfirm: submitExam,
                })
              }
              className="rounded-2xl bg-blue-600 px-7 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Exam'}
            </button>
          </div>
        </footer>
      )}

      {alertConfig && <AlertModal {...alertConfig} onClose={() => setAlertConfig(null)} />}
    </div>
  );
}

function AlertModal({ title, msg, type, onConfirm, onClose }: any) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-2xl">
        <div className="mb-4 flex justify-center">
          <div
            className={`rounded-2xl p-3 ${
              type === 'error'
                ? 'border border-rose-100 bg-rose-50 text-rose-500'
                : 'border border-blue-100 bg-blue-50 text-blue-600'
            }`}
          >
            {type === 'error' ? <AlertCircle size={32} /> : <HelpCircle size={32} />}
          </div>
        </div>
        <h3 className="text-xl font-black tracking-tight text-slate-900">{title}</h3>
        <p className="mt-2 mb-6 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
          {msg}
        </p>
        <div className="flex gap-3">
          {onConfirm && (
            <button
              onClick={onClose}
              className="flex-1 rounded-2xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
          <button
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
            className="flex-1 rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}