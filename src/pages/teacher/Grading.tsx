import { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle,
  X,
  Loader2,
  Save,
  XCircle,
  BookOpen,
  ClipboardList,
  Users,
  Sparkles,
  ChevronRight,
  Award,
  MessageSquare,
} from 'lucide-react';
import api from '../../api/client';

export default function TeacherGrading() {
  const [courses, setCourses] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [selectedExam, setSelectedExam] = useState<number | null>(null);

  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const [reviewData, setReviewData] = useState<any>(null);

  const [essayGrades, setEssayGrades] = useState<Record<number, string>>({});
  const [editFeedback, setEditFeedback] = useState('');
  const [isSavingScore, setIsSavingScore] = useState(false);

  const [messageModal, setMessageModal] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);

  useEffect(() => {
    api.get('/my-courses/').then(res => setCourses(res.data));
  }, []);

  const loadExams = async (courseId: number) => {
    setSelectedCourseId(courseId);
    try {
      const res = await api.get(`/courses/${courseId}/exams/`);
      setExams(res.data);
      setSubmissions([]);
      setSelectedExam(null);
    } catch {
      setMessageModal({
        title: 'Error',
        message: 'Failed to load exams.'
      });
    }
  };

  const loadSubmissions = async (examId: number) => {
    setSelectedExam(examId);
    try {
      const res = await api.get(`/exams/${examId}/submissions/`);
      setSubmissions(res.data);
    } catch {
      setMessageModal({
        title: 'Error',
        message: 'Failed to load submissions.'
      });
    }
  };

  const openReview = async (submission: any) => {
    setSelectedSubmission(submission);
    setEditFeedback(submission.teacher_feedback ?? '');
    setIsReviewModalOpen(true);
    setIsLoadingReview(true);
    setReviewData(null);

    try {
      const res = await api.get(`/submissions/${submission.id}/review/`);
      setReviewData(res.data);
      setEssayGrades(Object.fromEntries(
        res.data.answers
          .filter((answer: any) => answer.question_type === 'ESSAY' && answer.score !== null)
          .map((answer: any) => [answer.question_id, String(answer.score)])
      ));
    } catch {
      setMessageModal({
        title: 'Error',
        message: 'Failed to load submission details.'
      });
      setIsReviewModalOpen(false);
    } finally {
      setIsLoadingReview(false);
    }
  };

  const saveEssayGrades = async () => {
    setIsSavingScore(true);
    try {
      const grades = Object.fromEntries(
        Object.entries(essayGrades)
          .filter(([, score]) => score !== '')
          .map(([questionId, score]) => [questionId, Number(score)])
      );
      await api.patch(`/submissions/${selectedSubmission.id}/grade/`, {
        grades,
        feedback: editFeedback
      });

      const res = await api.get(
        `/submissions/${selectedSubmission.id}/review/`
      );
      setReviewData(res.data);
      setEssayGrades(Object.fromEntries(
        res.data.answers
          .filter((answer: any) => answer.question_type === 'ESSAY' && answer.score !== null)
          .map((answer: any) => [answer.question_id, String(answer.score)])
      ));

      if (selectedExam) {
        const subs = await api.get(
          `/exams/${selectedExam}/submissions/`
        );
        setSubmissions(subs.data);
      }

      setMessageModal({
        title: 'Success',
        message: 'Essay grades and feedback saved. Objective questions remain automatically graded.'
      });
    } catch {
      setMessageModal({
        title: 'Error',
        message: 'Failed to update score. Please try again.'
      });
    } finally {
      setIsSavingScore(false);
    }
  };

  const hasEssayAnswers = reviewData?.answers?.some(
    (answer: any) => answer.question_type === 'ESSAY'
  ) ?? false;

  return (
    <div className="mx-auto max-w-6xl space-y-8 text-slate-900">
      {/* HEADER */}
      <div>
        <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
          <Sparkles className="h-3.5 w-3.5 text-blue-600" />
          <span>Assessment Center</span>
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          Grading &amp; Results
        </h1>
        <p className="mt-1.5 text-sm font-medium text-slate-500">
          Select a course and exam to review student submissions, grade essays, and share feedback.
        </p>
      </div>

      {/* STEPS GRID */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* 1. SELECT COURSE */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Step 01
                </p>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Select Course
                </h2>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
              {courses.length}
            </span>
          </div>

          <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
            {courses.length === 0 ? (
              <p className="py-8 text-center text-xs font-medium text-slate-400">
                No courses available.
              </p>
            ) : (
              courses.map(c => {
                const isSelected = selectedCourseId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => loadExams(c.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-xs font-bold transition-all ${
                      isSelected
                        ? 'border-blue-200 bg-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'border-transparent bg-slate-50/80 text-slate-700 hover:border-blue-100 hover:bg-blue-50/70 hover:text-blue-700'
                    }`}
                  >
                    <span className="truncate pr-2">{c.title}</span>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-white' : 'text-slate-400'
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 2. SELECT EXAM */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Step 02
                </p>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Select Exam
                </h2>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
              {exams.length}
            </span>
          </div>

          <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
            {exams.length === 0 ? (
              <p className="py-8 text-center text-xs font-medium text-slate-400">
                {selectedCourseId
                  ? 'No exams found for this course.'
                  : 'Choose a course first to view exams.'}
              </p>
            ) : (
              exams.map(e => {
                const isSelected = selectedExam === e.id;
                return (
                  <button
                    key={e.id}
                    onClick={() => loadSubmissions(e.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-xs font-bold transition-all ${
                      isSelected
                        ? 'border-blue-200 bg-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'border-transparent bg-slate-50/80 text-slate-700 hover:border-blue-100 hover:bg-blue-50/70 hover:text-blue-700'
                    }`}
                  >
                    <span className="truncate pr-2">{e.title}</span>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-white' : 'text-slate-400'
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 3. STUDENT SUBMISSIONS */}
        <div className="col-span-1 rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 md:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Step 03
                </p>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Student Submissions
                </h2>
              </div>
            </div>
            <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {submissions.length} {submissions.length === 1 ? 'submission' : 'submissions'}
            </span>
          </div>

          {submissions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 py-10 text-center">
              <Award className="mx-auto mb-2 h-7 w-7 text-slate-300" />
              <p className="text-xs font-bold text-slate-600">
                No submissions to display yet
              </p>
              <p className="mt-1 text-[11px] font-medium text-slate-400">
                {selectedExam
                  ? 'Students have not submitted answers for this exam yet.'
                  : 'Select an exam above to load student submissions.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {submissions.map(sub => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-all hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-xs font-black text-blue-600">
                      {(sub.student_name || 'S').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-slate-900">
                        {sub.student_name}
                      </p>
                      <span className="mt-0.5 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {sub.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <p className="text-sm font-black text-blue-600">
                      {sub.score}%
                    </p>

                    <button
                      onClick={() => openReview(sub)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                    >
                      <FileText size={13} />
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* REVIEW MODAL */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-100 bg-white shadow-2xl">
            <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-blue-700 px-6 py-6 text-white">
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-200">
                    Submission Review
                  </p>
                  <h2 className="mt-1 text-xl font-black tracking-tight">
                    Review Submission
                  </h2>
                  <p className="mt-1 text-xs font-medium text-blue-100/90">
                    {selectedSubmission?.student_name} —{' '}
                    {reviewData?.exam_title || ''}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsReviewModalOpen(false);
                    setEssayGrades({});
                    setEditFeedback('');
                  }}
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
              ) : (
                <div className="space-y-4">
                  <section className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                          Current overall score: {reviewData?.score}%
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-600">
                          {hasEssayAnswers
                            ? `Status: ${reviewData?.status}. Objective questions are auto-graded; grade essay questions below.`
                            : 'Objective questions are automatically graded.'}
                        </p>
                      </div>
                    </div>
                    <div className="relative">
                      <textarea
                        value={editFeedback}
                        onChange={e => setEditFeedback(e.target.value)}
                        rows={2}
                        placeholder="Optional feedback for the student"
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                      />
                    </div>
                    <button
                      onClick={saveEssayGrades}
                      disabled={isSavingScore}
                      className="mt-3 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isSavingScore ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Save size={13} />
                      )}
                      {hasEssayAnswers
                        ? 'Save essay grades and feedback'
                        : 'Save feedback'}
                    </button>
                  </section>

                  {reviewData?.answers?.length === 0 && (
                    <p className="py-4 text-center text-xs font-medium text-slate-500">
                      No answers recorded for this submission.
                    </p>
                  )}

                  {reviewData?.answers?.map((answer: any, idx: number) => {
                    return (
                      <div
                        key={answer.question_id ?? idx}
                        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
                      >
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <p className="text-sm font-extrabold text-slate-900">
                            Q{idx + 1}. {answer.question_text}
                          </p>

                          <div className="flex shrink-0 items-center gap-2">
                            {answer.is_correct === null ? (
                              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                                Manual grading
                              </span>
                            ) : answer.is_correct ? (
                              <CheckCircle
                                className="text-emerald-600"
                                size={16}
                              />
                            ) : (
                              <XCircle className="text-rose-500" size={16} />
                            )}

                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-700">
                              {answer.score ??
                                (answer.question_type === 'ESSAY'
                                  ? 'Pending'
                                  : 0)}
                              /{answer.max_score}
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
                                      ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                                      : isSelected
                                      ? 'border-rose-200 bg-rose-50/80 text-rose-950'
                                      : 'border-slate-200/80 bg-slate-50/60 text-slate-700'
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
                                      (Student&apos;s answer)
                                    </span>
                                  )}
                                  {isSelected && isCorrect && (
                                    <span className="ml-2 font-extrabold text-emerald-700">
                                      ← Student
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="space-y-2.5 text-xs">
                            <div>
                              <p className="mb-1 flex items-center gap-1 font-bold text-slate-500">
                                <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
                                Student Answer
                              </p>
                              <p className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/70 p-3 font-medium text-slate-800">
                                {answer.student_answer || '—'}
                              </p>
                            </div>

                            {answer.question_type !== 'ESSAY' &&
                              answer.correct_answer && (
                                <div>
                                  <p className="mb-1 font-bold text-emerald-700">
                                    Correct Answer
                                  </p>
                                  <p className="whitespace-pre-wrap rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 font-medium text-emerald-950">
                                    {answer.correct_answer}
                                  </p>
                                </div>
                              )}
                          </div>
                        )}

                        {answer.question_type === 'ESSAY' && (
                          <div className="mt-3 flex items-center gap-2.5 border-t border-slate-100 pt-3">
                            <label
                              htmlFor={`essay-grade-${answer.question_id}`}
                              className="text-xs font-bold text-slate-700"
                            >
                              Essay score
                            </label>
                            <input
                              id={`essay-grade-${answer.question_id}`}
                              type="number"
                              min={0}
                              max={answer.max_score}
                              step="0.5"
                              value={essayGrades[answer.question_id] ?? ''}
                              onChange={event =>
                                setEssayGrades({
                                  ...essayGrades,
                                  [answer.question_id]: event.target.value,
                                })
                              }
                              className="w-24 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-bold text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
                            />
                            <span className="text-xs font-semibold text-slate-500">
                              / {answer.max_score}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MESSAGE MODAL */}
      {messageModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">
                {messageModal.title}
              </h2>
              <button
                onClick={() => setMessageModal(null)}
                className="rounded-xl bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mb-6 text-sm font-medium leading-6 text-slate-600">
              {messageModal.message}
            </p>
            <button
              onClick={() => setMessageModal(null)}
              className="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}