import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  ShieldCheck,
  ChevronRight,
  HelpCircle,
  FileText,
  X,
  Loader2,
  CheckCircle,
  XCircle,
  Sparkles,
  BookOpenCheck,
} from 'lucide-react';
import api from '../../api/client';

export default function StudentExams() {
  const [exams, setExams] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [alertConfig, setAlertConfig] = useState<any>(null);

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const [reviewData, setReviewData] = useState<any>(null);

  const navigate = useNavigate();

  const fetchData = async () => {
    const [exRes, subRes] = await Promise.all([
      api.get('/my-exams/'),
      api.get('/my-submissions/')
    ]);
    setExams(exRes.data);
    setSubmissions(subRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const startExam = (exam: any) => {
    const sub = submissions.find(s => s.exam === exam.id);
    if (sub) {
      setAlertConfig({
        title: 'Already Taken',
        msg: `You scored ${sub.score}%`,
        type: 'info'
      });
      return;
    }

    setAlertConfig({
      title: 'Start Exam?',
      msg: `You have ${exam.duration_minutes} minutes. Timer starts immediately.`,
      type: 'warning',
      onConfirm: () => {
        navigate('/student/exam-room', { state: { exam } });
      }
    });
  };

  const openReview = async (sub: any) => {
    setIsReviewModalOpen(true);
    setIsLoadingReview(true);
    setReviewData(null);

    try {
      const res = await api.get(`/submissions/${sub.id}/review/`);
      setReviewData(res.data);
    } catch {
      setAlertConfig({
        title: 'Error',
        message: 'Failed to load review.',
        type: 'info'
      });
      setIsReviewModalOpen(false);
    } finally {
      setIsLoadingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 text-slate-900">
      {/* HEADER */}
      <header>
        <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
          <Sparkles className="h-3.5 w-3.5 text-blue-600" />
          <span>Exam Portal</span>
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          My Exams
        </h1>
        <p className="mt-1.5 text-sm font-medium text-slate-500">
          View available exams, track your completed scores, and review your submitted answers.
        </p>
      </header>

      {/* EXAMS GRID */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {exams.map(exam => {
          const sub = submissions.find(s => s.exam === exam.id);
          return (
            <div
              key={exam.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 transition-all hover:border-blue-200 hover:shadow-xl"
            >
              <div>
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
                    <Award size={24} />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-extrabold text-blue-700">
                    <ShieldCheck size={13} />
                    Pass: {exam.passing_score}%
                  </span>
                </div>

                <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
                  {exam.title}
                </h3>

                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <BookOpenCheck className="h-3.5 w-3.5 text-slate-400" />
                  {exam.sections.reduce(
                    (a: any, s: any) => a + s.questions.length,
                    0
                  )}{' '}
                  Questions
                </p>

                {sub && (
                  <p className="mt-3 inline-flex items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                    Completed: {sub.score}%
                  </p>
                )}
              </div>

              {sub ? (
                <div className="mt-6 space-y-2.5">
                  <button
                    disabled
                    className="w-full cursor-not-allowed rounded-2xl border border-slate-200/80 bg-slate-100 py-3 text-xs font-bold text-slate-400"
                  >
                    Already Taken
                  </button>

                  <button
                    onClick={() => openReview(sub)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-100 bg-blue-50 py-3 text-xs font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                  >
                    <FileText size={16} />
                    Review Answers
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => startExam(exam)}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700"
                >
                  Start Exam <ChevronRight size={16} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* REVIEW MODAL — READ ONLY */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-100 bg-white shadow-2xl">
            <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-blue-700 px-6 py-6 text-white">
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-200">
                    Answer Review
                  </p>
                  <h2 className="mt-1 text-xl font-black tracking-tight">
                    Review Answers
                  </h2>
                  <p className="mt-1 text-xs font-medium text-blue-100/90">
                    {reviewData?.exam_title || ''}
                  </p>
                </div>
                <button
                  onClick={() => setIsReviewModalOpen(false)}
                  className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="p-6">
              {isLoadingReview ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="animate-spin text-blue-600" size={28} />
                </div>
              ) : reviewData?.answers?.length === 0 ? (
                <p className="py-8 text-center text-xs font-medium text-slate-500">
                  No answers recorded.
                </p>
              ) : (
                <div className="space-y-4">
                  {reviewData?.answers?.map((answer: any, idx: number) => (
                    <div
                      key={answer.id ?? idx}
                      className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <p className="text-sm font-extrabold text-slate-900">
                          Q{idx + 1}. {answer.question_text}
                        </p>

                        <div className="flex shrink-0 items-center gap-2">
                          {answer.is_correct === null ? (
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                              Pending grading
                            </span>
                          ) : answer.is_correct ? (
                            <CheckCircle
                              className="text-emerald-600"
                              size={16}
                            />
                          ) : (
                            <XCircle className="text-rose-500" size={16} />
                          )}
                          <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-slate-700 border border-slate-200/70">
                            {answer.score}/{answer.max_score}
                          </span>
                        </div>
                      </div>

                      {answer.question_type === 'MCQ' ? (
                        <div className="space-y-1.5 text-xs">
                          {answer.options?.map((opt: any) => {
                            const isSelected =
                              opt.id === answer.selected_option_id;
                            const isCorrect =
                              opt.id === answer.correct_option_id;

                            return (
                              <div
                                key={opt.id}
                                className={`rounded-xl border p-2.5 ${
                                  isCorrect
                                    ? 'border-emerald-200 bg-emerald-50/90 text-emerald-950'
                                    : isSelected
                                    ? 'border-rose-200 bg-rose-50/90 text-rose-950'
                                    : 'border-slate-200/80 bg-white text-slate-700'
                                }`}
                              >
                                <span className="font-extrabold">
                                  {opt.label}.
                                </span>{' '}
                                {opt.text}
                                {isCorrect && (
                                  <span className="ml-2 font-extrabold text-emerald-700">
                                    (Correct)
                                  </span>
                                )}
                                {isSelected && !isCorrect && (
                                  <span className="ml-2 font-extrabold text-rose-700">
                                    (Your answer)
                                  </span>
                                )}
                                {isSelected && isCorrect && (
                                  <span className="ml-2 font-extrabold text-emerald-700">
                                    ← Your answer
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="space-y-2 text-xs">
                          <div>
                            <p className="mb-1 font-bold text-slate-500">
                              Your Answer
                            </p>
                            <p className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-3 font-medium text-slate-800">
                              {answer.student_answer || '—'}
                            </p>
                          </div>

                          {answer.correct_answer && (
                            <div>
                              <p className="mb-1 font-bold text-emerald-700">
                                Correct Answer
                              </p>
                              <p className="whitespace-pre-wrap rounded-xl border border-emerald-200 bg-emerald-50/90 p-3 font-medium text-emerald-950">
                                {answer.correct_answer}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ALERT MODAL */}
      {alertConfig && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-2xl">
            <div className="mb-4 flex justify-center">
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-3 text-blue-600">
                <HelpCircle size={32} />
              </div>
            </div>
            <h3 className="text-xl font-black tracking-tight text-slate-900">
              {alertConfig.title}
            </h3>
            <p className="mt-2 mb-6 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
              {alertConfig.msg || alertConfig.message}
            </p>
            <div className="flex gap-3">
              {alertConfig.onConfirm && (
                <button
                  onClick={() => setAlertConfig(null)}
                  className="flex-1 rounded-2xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
              <button
                onClick={() => {
                  if (alertConfig.onConfirm) alertConfig.onConfirm();
                  setAlertConfig(null);
                }}
                className="flex-1 rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}