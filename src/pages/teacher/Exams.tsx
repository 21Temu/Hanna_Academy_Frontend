import { useState, useEffect, type FormEvent } from 'react';
import { Award, Plus, FileEdit, Trash2, X, Loader2 } from 'lucide-react';
import api from '../../api/client';
import { showConfirmation, showMessage } from '../../components/modalService';

export default function TeacherExams() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [exams, setExams] = useState<any[]>([]);
  
  // Modals
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<any>(null);
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [expandedExamId, setExpandedExamId] = useState<number | null>(null);

  // Forms
  const [newExam, setNewExam] = useState({ title: '', duration_minutes: 30, passing_score: 50, publish_at: '', is_published: false });
  const [newSection, setNewSection] = useState({ title: 'Section 1', instructions: 'Choose the best answer', marks_per_question: 1, negative_marks: 0, order: 1 });
  const [newQuestion, setNewQuestion] = useState({ text: '', question_type: 'MCQ', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', correct_text_answer: '' });
  
  const [currentExamId, setCurrentExamId] = useState<number | null>(null);
  const [currentSectionId, setCurrentSectionId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => { api.get('/my-courses/').then(res => setCourses(res.data)); }, []);

  const fetchExams = async (courseId: number) => {
    setIsLoading(true);
    const res = await api.get(`/courses/${courseId}/exams/`);
    setExams(res.data);
    setIsLoading(false);
  };

  const selectCourse = (course: any) => {
    setSelectedCourse(course);
    fetchExams(course.id);
  };

  const handleSaveExam = async (e: FormEvent) => {
    e.preventDefault();
    const examData = {
      ...newExam,
      publish_at: newExam.publish_at
        ? new Date(newExam.publish_at).toISOString()
        : null,
      course: selectedCourse.id,
    };
    if (editingExam) {
      await api.put(`/exams/${editingExam.id}/`, examData);
    } else {
      await api.post('/create-exam/', examData);
    }
    setIsExamModalOpen(false);
    fetchExams(selectedCourse.id);
  };

  const handleDeleteExam = async (id: number) => {
    const confirmed = await showConfirmation('Delete this exam?', {
      title: 'Delete exam',
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;
    await api.delete(`/exams/${id}/`);
    fetchExams(selectedCourse.id);
  };

  const togglePublish = async (exam: any) => {
    await api.put(`/exams/${exam.id}/`, { ...exam, is_published: !exam.is_published });
    fetchExams(selectedCourse.id);
  };

  const handleCreateSection = async (e: FormEvent) => {
    e.preventDefault();
    const res = await api.post('/create-section/', { ...newSection, exam: currentExamId });
    setCurrentSectionId(res.data.id);
    setIsSectionModalOpen(false);
    setIsQuestionModalOpen(true);
  };

  const handleAddQuestion = async (e: FormEvent) => {
    e.preventDefault();
    await api.post('/create-question/', { ...newQuestion, section: currentSectionId });
    await showMessage('Question added!', { title: 'Question added' });
    setNewQuestion({ text: '', question_type: 'MCQ', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', correct_text_answer: '' });
    if (selectedCourse) await fetchExams(selectedCourse.id);
  };

  const handleSaveQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !editingQuestion) return;
    const confirmed = await showConfirmation(
      'This answer-key change will automatically regrade all existing submissions. Continue?',
      {
        title: 'Confirm answer-key change',
        confirmLabel: 'Update and regrade',
      }
    );
    if (!confirmed) {
      return;
    }

    try {
      await api.patch(`/questions/${editingQuestion.id}/`, {
        text: editingQuestion.text,
        question_type: editingQuestion.question_type,
        option_a: editingQuestion.option_a,
        option_b: editingQuestion.option_b,
        option_c: editingQuestion.option_c,
        option_d: editingQuestion.option_d,
        correct_option: editingQuestion.correct_option,
        correct_text_answer: editingQuestion.correct_text_answer,
      });
      setEditingQuestion(null);
      await fetchExams(selectedCourse.id);
    } catch {
      await showMessage('Failed to update question and regrade submissions.', {
        title: 'Update failed',
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-slate-900">Exam Management</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Course Selector Sidebar */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm h-fit">
          <h2 className="text-xs font-bold uppercase text-slate-400 mb-3 px-2">Select Course</h2>
          {courses.map(c => (
            <button key={c.id} onClick={() => selectCourse(c)} className={`w-full text-left p-3 text-xs font-bold rounded-xl mb-1 transition-colors ${selectedCourse?.id === c.id ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}>
              {c.title}
            </button>
          ))}
        </div>

        {/* Exams Content */}
        <div className="md:col-span-3">
          {!selectedCourse ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
              <Award className="mx-auto h-12 w-12 text-slate-300 mb-4" />
              <p className="text-slate-500 font-bold">Select a course to view its exams.</p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">{selectedCourse.title} Exams</h2>
                <button onClick={() => { setEditingExam(null); setNewExam({ title: '', duration_minutes: 30, passing_score: 50, publish_at: '', is_published: false }); setIsExamModalOpen(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex gap-2">
                  <Plus size={14} /> Create Exam
                </button>
              </div>

              {isLoading ? <Loader2 className="mx-auto animate-spin text-blue-600" /> : exams.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-8">No exams yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {exams.map(exam => (
                    <div key={exam.id} className="border border-slate-100 p-5 rounded-2xl bg-slate-50 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-slate-900">{exam.title}</h3>
                          <button onClick={() => togglePublish(exam)} className={`text-[10px] font-bold px-2 py-1 rounded ${exam.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                            {exam.is_published ? 'PUBLISHED' : 'DRAFT'}
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-500 mb-2">Duration: {exam.duration_minutes} mins • Pass: {exam.passing_score}%</p>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button onClick={() => { setCurrentExamId(exam.id); setIsSectionModalOpen(true); }} className="flex-1 bg-white border border-blue-200 text-blue-600 py-2 rounded-lg text-xs font-bold hover:bg-blue-50">Add Q</button>
                        <button onClick={() => { setEditingExam(exam); setNewExam({ ...exam, publish_at: toDateTimeLocal(exam.publish_at) }); setIsExamModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 bg-white rounded-lg border"><FileEdit size={16} /></button>
                        <button onClick={() => handleDeleteExam(exam.id)} className="p-2 text-slate-400 hover:text-red-600 bg-white rounded-lg border"><Trash2 size={16} /></button>
                      </div>
                      <button
                        onClick={() => setExpandedExamId(expandedExamId === exam.id ? null : exam.id)}
                        className="mt-3 text-left text-xs font-bold text-blue-700 hover:underline"
                      >
                        {expandedExamId === exam.id ? 'Hide questions' : 'View / edit questions'}
                      </button>
                      {expandedExamId === exam.id && (
                        <div className="mt-3 space-y-3 border-t pt-3">
                          {exam.sections?.map((section: any) => (
                            <div key={section.id}>
                              <p className="text-xs font-bold text-slate-500">{section.title}</p>
                              {section.questions?.map((question: any, index: number) => (
                                <div key={question.id} className="mt-2 flex items-start justify-between gap-2 rounded-lg bg-white p-2">
                                  <p className="text-xs text-slate-700">{index + 1}. {question.text}</p>
                                  <button
                                    onClick={() => setEditingQuestion({ ...question })}
                                    className="shrink-0 text-xs font-bold text-blue-700 hover:underline"
                                  >
                                    Edit
                                  </button>
                                </div>
                              ))}
                            </div>
                          ))}
                          {(!exam.sections?.length || exam.sections.every((section: any) => !section.questions?.length)) && (
                            <p className="text-xs text-slate-400">No questions yet.</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* CREATE/EDIT EXAM MODAL */}
      {isExamModalOpen && (
        <Modal title={editingExam ? "Edit Exam" : "Create Exam"} onClose={() => setIsExamModalOpen(false)}>
          <form onSubmit={handleSaveExam} className="space-y-4">
            <input type="text" placeholder="Exam Title" required value={newExam.title} onChange={e => setNewExam({...newExam, title: e.target.value})} className="w-full border p-3 rounded-xl" />
            <div className="flex gap-4">
              <input type="number" placeholder="Duration (mins)" required value={newExam.duration_minutes} onChange={e => setNewExam({...newExam, duration_minutes: Number(e.target.value)})} className="w-full border p-3 rounded-xl" />
              <input type="number" placeholder="Pass Score (%)" required value={newExam.passing_score} onChange={e => setNewExam({...newExam, passing_score: Number(e.target.value)})} className="w-full border p-3 rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Schedule publish (optional)</label>
              <p className="mb-2 text-xs text-slate-500">Leave blank to publish manually.</p>
              <input type="datetime-local" value={newExam.publish_at || ''} onChange={e => setNewExam({...newExam, publish_at: e.target.value})} className="w-full border p-3 rounded-xl" />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold">Save Exam</button>
          </form>
        </Modal>
      )}

      {/* CREATE SECTION MODAL */}
      {isSectionModalOpen && (
        <Modal title="Create Section" onClose={() => setIsSectionModalOpen(false)}>
          <form onSubmit={handleCreateSection} className="space-y-4">
            <input type="text" placeholder="Section Title (e.g. Section 1: MCQ)" required onChange={e => setNewSection({...newSection, title: e.target.value})} className="w-full border p-3 rounded-xl" />
            <input type="text" placeholder="Instructions (e.g. Choose the best answer)" required onChange={e => setNewSection({...newSection, instructions: e.target.value})} className="w-full border p-3 rounded-xl" />
            <div className="flex gap-4">
              <input type="number" step="0.1" placeholder="Marks" required onChange={e => setNewSection({...newSection, marks_per_question: Number(e.target.value)})} className="w-full border p-3 rounded-xl" />
              <input type="number" step="0.1" placeholder="Negative Marks" onChange={e => setNewSection({...newSection, negative_marks: Number(e.target.value)})} className="w-full border p-3 rounded-xl" />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold">Next: Add Questions</button>
          </form>
        </Modal>
      )}

      {/* ADD QUESTION MODAL */}
      {isQuestionModalOpen && (
        <Modal title="Add Question" onClose={() => setIsQuestionModalOpen(false)}>
          <form onSubmit={handleAddQuestion} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <select onChange={e => setNewQuestion({...newQuestion, question_type: e.target.value})} className="w-full border p-3 rounded-xl bg-white">
              <option value="MCQ">Multiple Choice</option>
              <option value="TF">True / False</option>
              <option value="SHORT">Short Answer</option>
              <option value="ESSAY">Essay</option>
            </select>
            <textarea placeholder="Question Text" required onChange={e => setNewQuestion({...newQuestion, text: e.target.value})} className="w-full border p-3 rounded-xl h-20 resize-none" />
            {newQuestion.question_type === 'MCQ' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="Option A" onChange={e => setNewQuestion({...newQuestion, option_a: e.target.value})} className="border p-2 rounded-lg text-sm" />
                  <input type="text" placeholder="Option B" onChange={e => setNewQuestion({...newQuestion, option_b: e.target.value})} className="border p-2 rounded-lg text-sm" />
                  <input type="text" placeholder="Option C" onChange={e => setNewQuestion({...newQuestion, option_c: e.target.value})} className="border p-2 rounded-lg text-sm" />
                  <input type="text" placeholder="Option D" onChange={e => setNewQuestion({...newQuestion, option_d: e.target.value})} className="border p-2 rounded-lg text-sm" />
                </div>
                <select onChange={e => setNewQuestion({...newQuestion, correct_option: e.target.value})} className="w-full border p-2 rounded-lg">
                  <option value="A">Correct: A</option><option value="B">Correct: B</option><option value="C">Correct: C</option><option value="D">Correct: D</option>
                </select>
              </>
            )}

            {editingQuestion && (
              <Modal title="Edit Question and Answer Key" onClose={() => setEditingQuestion(null)}>
                <form onSubmit={handleSaveQuestion} className="max-h-[70vh] space-y-4 overflow-y-auto pr-2">
                  <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                    Saved answer-key changes automatically recalculate every existing submission for this exam.
                  </p>
                  <select
                    value={editingQuestion.question_type}
                    onChange={event => setEditingQuestion({ ...editingQuestion, question_type: event.target.value })}
                    className="w-full rounded-xl border p-3"
                  >
                    <option value="MCQ">Multiple Choice</option>
                    <option value="TF">True / False</option>
                    <option value="SHORT">Short Answer</option>
                    <option value="ESSAY">Essay</option>
                  </select>
                  <textarea
                    required
                    value={editingQuestion.text}
                    onChange={event => setEditingQuestion({ ...editingQuestion, text: event.target.value })}
                    className="h-24 w-full resize-none rounded-xl border p-3"
                    placeholder="Question text"
                  />
                  {editingQuestion.question_type === 'MCQ' && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        {(['a', 'b', 'c', 'd'] as const).map(option => (
                          <input
                            key={option}
                            required
                            value={editingQuestion[`option_${option}`] || ''}
                            onChange={event => setEditingQuestion({ ...editingQuestion, [`option_${option}`]: event.target.value })}
                            className="rounded-lg border p-2 text-sm"
                            placeholder={`Option ${option.toUpperCase()}`}
                          />
                        ))}
                      </div>
                      <select
                        value={editingQuestion.correct_option || 'A'}
                        onChange={event => setEditingQuestion({ ...editingQuestion, correct_option: event.target.value })}
                        className="w-full rounded-lg border p-2"
                      >
                        {['A', 'B', 'C', 'D'].map(option => <option key={option} value={option}>Correct: {option}</option>)}
                      </select>
                    </>
                  )}
                  {editingQuestion.question_type === 'TF' && (
                    <select
                      value={editingQuestion.correct_option || 'True'}
                      onChange={event => setEditingQuestion({ ...editingQuestion, correct_option: event.target.value })}
                      className="w-full rounded-lg border p-2"
                    >
                      <option value="True">Correct: True</option>
                      <option value="False">Correct: False</option>
                    </select>
                  )}
                  {editingQuestion.question_type === 'SHORT' && (
                    <input
                      required
                      value={editingQuestion.correct_text_answer || ''}
                      onChange={event => setEditingQuestion({ ...editingQuestion, correct_text_answer: event.target.value })}
                      className="w-full rounded-lg border p-2"
                      placeholder="Correct text answer"
                    />
                  )}
                  <button type="submit" className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white">
                    Save and regrade submissions
                  </button>
                </form>
              </Modal>
            )}
            {newQuestion.question_type === 'TF' && (
              <select onChange={e => setNewQuestion({...newQuestion, correct_option: e.target.value})} className="w-full border p-2 rounded-lg">
                <option value="True">Correct: True</option><option value="False">Correct: False</option>
              </select>
            )}
            {newQuestion.question_type === 'SHORT' && (
              <input type="text" placeholder="Correct Text Answer" onChange={e => setNewQuestion({...newQuestion, correct_text_answer: e.target.value})} className="w-full border p-2 rounded-lg" />
            )}
            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold">Add Question</button>
            <button type="button" onClick={() => setIsQuestionModalOpen(false)} className="w-full text-slate-500 text-xs font-bold py-2">Done Adding</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, children, onClose }: any) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in zoom-in-95">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black text-slate-900">{title}</h2>
          <button onClick={onClose} className="p-1.5 bg-slate-100 rounded-full text-slate-500 hover:text-slate-900"><X size={18}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function toDateTimeLocal(value: string | null | undefined) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}