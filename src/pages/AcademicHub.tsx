import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Bell, BookOpen, CalendarDays, Check, FileQuestion, MessageSquareText, Newspaper } from 'lucide-react';
import api from '../api/client';

type Role = 'student' | 'teacher';
type Course = { id: number; title: string };
type Notification = {
  id: number;
  title: string;
  message: string;
  category: string;
  created_at: string;
  read_at: string | null;
};
type Event = {
  id: number;
  title: string;
  description: string;
  event_type: string;
  starts_at: string;
  ends_at: string | null;
  course_title: string | null;
  teacher_name: string;
};
type Announcement = {
  id: number;
  title: string;
  content: string;
  media: string | null;
  created_at: string;
  is_read: boolean;
  course_title: string | null;
  teacher_name: string;
};
type Feedback = {
  id: number;
  title: string;
  message: string;
  created_at: string;
  read_at: string | null;
  student: number;
  student_name: string;
  teacher_name: string;
  course_title: string | null;
};
type BankEntry = {
  id: number;
  question_type: string;
  text: string;
  option_a: string | null;
  option_b: string | null;
  option_c: string | null;
  option_d: string | null;
  correct_option: string | null;
  correct_text_answer: string | null;
};
type Exam = { id: number; title: string; sections: { id: number; title: string }[] };
type User = { id: number; display_name: string; username: string };

const tabs = [
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'feedback', label: 'Feedback', icon: MessageSquareText },
  { id: 'bank', label: 'Question bank', icon: FileQuestion, teacherOnly: true },
] as const;

export default function AcademicHub({ role }: { role: Role }) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['id']>('notifications');
  const [courses, setCourses] = useState<Course[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [bank, setBank] = useState<BankEntry[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const requests = [
        api.get('/my-courses/'),
        api.get('/notifications/'),
        api.get('/calendar/events/'),
        api.get('/announcements/'),
        api.get('/student-feedback/'),
      ];
      if (role === 'teacher') {
        requests.push(api.get('/question-bank/'), api.get('/auth/users/'));
      }
      const results = await Promise.all(requests);
      setCourses(results[0].data);
      setNotifications(results[1].data);
      setEvents(results[2].data);
      setAnnouncements(results[3].data);
      setFeedback(results[4].data);
      if (role === 'teacher') {
        setBank(results[5].data);
        setStudents(results[6].data);
      }
      setError('');
    } catch {
      setError('Could not load this page. Please check your connection and try again.');
    }
  }, [role]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const showSuccess = (message: string) => {
    setSuccess(message);
    window.setTimeout(() => setSuccess(''), 3500);
  };

  const markNotificationRead = async (item: Notification) => {
    if (item.read_at) return;
    try {
      await api.post(`/notifications/${item.id}/read/`);
      setNotifications(current => current.map(notification => (
        notification.id === item.id
          ? { ...notification, read_at: new Date().toISOString() }
          : notification
      )));
      window.dispatchEvent(new Event('notifications-updated'));
    } catch {
      setError('Could not mark the notification as read.');
    }
  };

  const markAnnouncementRead = async (item: Announcement) => {
    if (item.is_read) return;
    try {
      await api.post(`/announcements/${item.id}/read/`);
      setAnnouncements(current => current.map(announcement => (
        announcement.id === item.id ? { ...announcement, is_read: true } : announcement
      )));
    } catch {
      setError('Could not mark the news as read.');
    }
  };

  const markFeedbackRead = async (item: Feedback) => {
    if (item.read_at) return;
    try {
      await api.post(`/student-feedback/${item.id}/read/`);
      setFeedback(current => current.map(entry => (
        entry.id === item.id ? { ...entry, read_at: new Date().toISOString() } : entry
      )));
    } catch {
      setError('Could not mark the feedback as read.');
    }
  };

  const visibleTabs = tabs.filter(tab => !('teacherOnly' in tab) || role === 'teacher');

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7">
        <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          <BookOpen size={14} /> Learning community
        </p>
        <h1 className="text-3xl font-black text-slate-900">
          {role === 'teacher' ? 'Classroom hub' : 'My updates'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {role === 'teacher'
            ? 'Share updates, schedule events, send feedback, and reuse your questions.'
            : 'Keep up with schedules, teacher news, and personal feedback.'}
        </p>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}

      <div className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-sm">
        {visibleTabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition ${
              activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'notifications' && (
        <section className="space-y-3">
          <SectionHeading title="Notifications" detail="Updates delivered to your account." />
          {notifications.length === 0 ? <Empty message="You're all caught up." /> : notifications.map(item => (
            <article key={item.id} className={`rounded-2xl border p-5 ${item.read_at ? 'border-slate-100 bg-white' : 'border-blue-100 bg-blue-50/60'}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                  <p className="mt-2 text-xs text-slate-400">{formatDate(item.created_at)}</p>
                </div>
                {!item.read_at && (
                  <button type="button" onClick={() => void markNotificationRead(item)} className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">
                    <Check size={14} /> Mark read
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {activeTab === 'calendar' && (
        <section className="space-y-4">
          <SectionHeading title="Calendar" detail="Course sessions, exams, and other scheduled events." />
          {role === 'teacher' && <EventForm courses={courses} onSaved={async () => { await refresh(); showSuccess('Event scheduled and students notified.'); }} />}
          {events.length === 0 ? <Empty message="No events scheduled yet." /> : events.map(event => (
            <article key={event.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase text-indigo-700">{event.event_type}</span>
                  <h3 className="mt-3 font-bold text-slate-900">{event.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{event.description}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    {event.course_title || 'All students'} {event.teacher_name ? `• ${event.teacher_name}` : ''}
                  </p>
                </div>
                <time className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700">{formatDate(event.starts_at)}</time>
              </div>
            </article>
          ))}
        </section>
      )}

      {activeTab === 'news' && (
        <section className="space-y-4">
          <SectionHeading title={role === 'teacher' ? 'Course news' : 'News from your teachers'} detail="Announcements can include text, an image, or a video." />
          {role === 'teacher' && <AnnouncementForm courses={courses} onSaved={async () => { await refresh(); showSuccess('News posted and students notified.'); }} />}
          {announcements.length === 0 ? <Empty message="No news has been posted yet." /> : announcements.map(item => (
            <article key={item.id} className={`rounded-2xl border bg-white p-5 shadow-sm ${role === 'student' && !item.is_read ? 'border-blue-200' : 'border-slate-100'}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{item.teacher_name} • {item.course_title || 'All students'} • {formatDate(item.created_at)}</p>
                </div>
                {role === 'student' && !item.is_read && (
                  <button type="button" onClick={() => void markAnnouncementRead(item)} className="shrink-0 text-xs font-bold text-blue-700">Mark read</button>
                )}
              </div>
              {item.content && <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.content}</p>}
              {item.media && (
                item.media.match(/\.(mp4|webm|mov|m4v)(\?|$)/i)
                  ? <video className="mt-4 max-h-96 w-full rounded-xl bg-black" controls src={item.media}>Video playback is not supported.</video>
                  : <img className="mt-4 max-h-96 w-full rounded-xl object-contain" src={item.media} alt={item.title} />
              )}
            </article>
          ))}
        </section>
      )}

      {activeTab === 'feedback' && (
        <section className="space-y-4">
          <SectionHeading title={role === 'teacher' ? 'Student feedback' : 'Feedback from your teachers'} detail="Personal notes and feedback are visible only to the intended student and teacher." />
          {role === 'teacher' && <FeedbackForm courses={courses} students={students} onSaved={async () => { await refresh(); showSuccess('Feedback sent and student notified.'); }} />}
          {feedback.length === 0 ? <Empty message="No feedback yet." /> : feedback.map(item => (
            <article key={item.id} className={`rounded-2xl border bg-white p-5 shadow-sm ${role === 'student' && !item.read_at ? 'border-blue-200' : 'border-slate-100'}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {role === 'teacher' ? `To ${item.student_name}` : `From ${item.teacher_name}`}
                    {item.course_title ? ` • ${item.course_title}` : ''} • {formatDate(item.created_at)}
                  </p>
                </div>
                {role === 'student' && !item.read_at && (
                  <button type="button" onClick={() => void markFeedbackRead(item)} className="shrink-0 text-xs font-bold text-blue-700">Mark read</button>
                )}
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.message}</p>
            </article>
          ))}
        </section>
      )}

      {activeTab === 'bank' && role === 'teacher' && (
        <QuestionBank
          courses={courses}
          bank={bank}
          onChanged={async () => { await refresh(); showSuccess('Question bank updated.'); }}
          setError={setError}
          busy={busy}
          setBusy={setBusy}
        />
      )}
    </div>
  );
}

function EventForm({ courses, onSaved }: { courses: Course[]; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ title: '', event_type: 'course', description: '', course: '', starts_at: '', ends_at: '' });
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await api.post('/calendar/events/', {
        ...form,
        course: form.course ? Number(form.course) : null,
        starts_at: new Date(form.starts_at).toISOString(),
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      });
      setForm({ title: '', event_type: 'course', description: '', course: '', starts_at: '', ends_at: '' });
      await onSaved();
    } catch {
      setError('Could not schedule this event. Check the selected course and times.');
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:grid-cols-2">
      <input required value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="Event title" className="rounded-xl border p-3 text-sm" />
      <select value={form.event_type} onChange={event => setForm({ ...form, event_type: event.target.value })} className="rounded-xl border bg-white p-3 text-sm">
        <option value="course">Course session</option><option value="exam">Exam</option><option value="other">Other</option>
      </select>
      <select value={form.course} onChange={event => setForm({ ...form, course: event.target.value })} className="rounded-xl border bg-white p-3 text-sm">
        <option value="">All students</option>{courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
      </select>
      <input required type="datetime-local" value={form.starts_at} onChange={event => setForm({ ...form, starts_at: event.target.value })} className="rounded-xl border p-3 text-sm" />
      <input type="datetime-local" value={form.ends_at} onChange={event => setForm({ ...form, ends_at: event.target.value })} className="rounded-xl border p-3 text-sm" />
      <textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Details (optional)" className="rounded-xl border p-3 text-sm md:col-span-2" />
      {error && <p role="alert" className="text-sm text-red-600 md:col-span-2">{error}</p>}
      <button className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white md:col-span-2">Schedule event</button>
    </form>
  );
}

function AnnouncementForm({ courses, onSaved }: { courses: Course[]; onSaved: () => Promise<void> }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [course, setCourse] = useState('');
  const [media, setMedia] = useState<File | null>(null);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const data = new FormData();
    data.append('title', title);
    data.append('content', content);
    if (course) data.append('course', course);
    if (media) data.append('media', media);
    try {
      await api.post('/announcements/', data);
      setTitle('');
      setContent('');
      setCourse('');
      setMedia(null);
      await onSaved();
    } catch {
      setError('Could not publish news. Attach an image/video or enter text, and keep media under 100 MB.');
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
      <input required value={title} onChange={event => setTitle(event.target.value)} placeholder="News title" className="w-full rounded-xl border p-3 text-sm" />
      <textarea value={content} onChange={event => setContent(event.target.value)} placeholder="Write an announcement..." className="min-h-24 w-full rounded-xl border p-3 text-sm" />
      <div className="grid gap-3 sm:grid-cols-2">
        <select value={course} onChange={event => setCourse(event.target.value)} className="rounded-xl border bg-white p-3 text-sm">
          <option value="">All students</option>{courses.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
        <input type="file" accept=".jpg,.jpeg,.png,.gif,.webp,.avif,.mp4,.webm,.mov,.m4v" onChange={event => setMedia(event.target.files?.[0] || null)} className="rounded-xl border p-2 text-sm" />
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white">Publish news</button>
    </form>
  );
}

function FeedbackForm({ courses, students, onSaved }: { courses: Course[]; students: User[]; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ student: '', course: '', title: '', message: '' });
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await api.post('/student-feedback/', {
        ...form,
        student: Number(form.student),
        course: form.course ? Number(form.course) : null,
      });
      setForm({ student: '', course: '', title: '', message: '' });
      await onSaved();
    } catch {
      setError('Could not send feedback. If a course is selected, the student must be enrolled in it.');
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:grid-cols-2">
      <select required value={form.student} onChange={event => setForm({ ...form, student: event.target.value })} className="rounded-xl border bg-white p-3 text-sm">
        <option value="">Select student</option>{students.map(student => <option key={student.id} value={student.id}>{student.display_name || student.username}</option>)}
      </select>
      <select value={form.course} onChange={event => setForm({ ...form, course: event.target.value })} className="rounded-xl border bg-white p-3 text-sm">
        <option value="">No course linked</option>{courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
      </select>
      <input required value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="Subject" className="rounded-xl border p-3 text-sm md:col-span-2" />
      <textarea required value={form.message} onChange={event => setForm({ ...form, message: event.target.value })} placeholder="Write feedback or a note..." className="min-h-24 rounded-xl border p-3 text-sm md:col-span-2" />
      {error && <p role="alert" className="text-sm text-red-600 md:col-span-2">{error}</p>}
      <button className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white md:col-span-2">Send feedback</button>
    </form>
  );
}

function QuestionBank({
  courses,
  bank,
  onChanged,
  setError,
  busy,
  setBusy,
}: {
  courses: Course[];
  bank: BankEntry[];
  onChanged: () => Promise<void>;
  setError: (message: string) => void;
  busy: boolean;
  setBusy: (value: boolean) => void;
}) {
  const [form, setForm] = useState({ text: '', question_type: 'MCQ', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', correct_text_answer: '' });
  const [courseId, setCourseId] = useState('');
  const [examId, setExamId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [exams, setExams] = useState<Exam[]>([]);

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    api.get(`/courses/${courseId}/exams/`)
      .then(response => { if (active) setExams(response.data); })
      .catch(() => setError('Could not load exams for this course.'));
    return () => { active = false; };
  }, [courseId, setError]);

  const selectedExam = useMemo(() => exams.find(exam => String(exam.id) === examId), [exams, examId]);

  const addQuestion = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/question-bank/', form);
      setForm({ text: '', question_type: 'MCQ', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', correct_text_answer: '' });
      await onChanged();
    } catch {
      setError('Could not add that question to the bank.');
    } finally {
      setBusy(false);
    }
  };

  const reuseQuestion = async (id: number) => {
    if (!sectionId) {
      setError('Select a course, exam, and exam section before reusing a question.');
      return;
    }
    try {
      await api.post(`/question-bank/${id}/reuse/`, { section: Number(sectionId) });
      setError('');
      await onChanged();
    } catch {
      setError('Could not add this question to the selected exam section.');
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeading title="Question bank" detail="Questions are saved here when created and can be added to multiple exams." />
      <form onSubmit={addQuestion} className="grid gap-3 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:grid-cols-2">
        <textarea required value={form.text} onChange={event => setForm({ ...form, text: event.target.value })} placeholder="New reusable question" className="min-h-20 rounded-xl border p-3 text-sm md:col-span-2" />
        <select value={form.question_type} onChange={event => setForm({ ...form, question_type: event.target.value })} className="rounded-xl border bg-white p-3 text-sm">
          <option value="MCQ">Multiple choice</option><option value="TF">True / False</option><option value="SHORT">Short answer</option><option value="ESSAY">Essay</option>
        </select>
        {form.question_type === 'MCQ' && (
          <>
            <div className="grid grid-cols-2 gap-2 md:col-span-2">
              {(['a', 'b', 'c', 'd'] as const).map(option => (
                <input key={option} required value={form[`option_${option}`]} onChange={event => setForm({ ...form, [`option_${option}`]: event.target.value })} placeholder={`Option ${option.toUpperCase()}`} className="rounded-xl border p-3 text-sm" />
              ))}
            </div>
            <select value={form.correct_option} onChange={event => setForm({ ...form, correct_option: event.target.value })} className="rounded-xl border bg-white p-3 text-sm">
              {['A', 'B', 'C', 'D'].map(option => <option key={option} value={option}>Correct answer: {option}</option>)}
            </select>
          </>
        )}
        {form.question_type === 'TF' && (
          <select value={form.correct_option} onChange={event => setForm({ ...form, correct_option: event.target.value })} className="rounded-xl border bg-white p-3 text-sm">
            <option value="True">Correct answer: True</option><option value="False">Correct answer: False</option>
          </select>
        )}
        {form.question_type === 'SHORT' && (
          <input required value={form.correct_text_answer} onChange={event => setForm({ ...form, correct_text_answer: event.target.value })} placeholder="Correct text answer" className="rounded-xl border p-3 text-sm" />
        )}
        <button disabled={busy} className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-60 md:col-span-2">
          {busy ? 'Saving...' : 'Save new bank question'}
        </button>
      </form>

      <div className="grid gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:grid-cols-3">
        <select value={courseId} onChange={event => { setCourseId(event.target.value); setExams([]); setExamId(''); setSectionId(''); }} className="rounded-xl border bg-white p-3 text-sm">
          <option value="">Choose course to reuse in</option>{courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
        <select disabled={!courseId} value={examId} onChange={event => { setExamId(event.target.value); setSectionId(''); }} className="rounded-xl border bg-white p-3 text-sm">
          <option value="">Choose exam</option>{exams.map(exam => <option key={exam.id} value={exam.id}>{exam.title}</option>)}
        </select>
        <select disabled={!selectedExam} value={sectionId} onChange={event => setSectionId(event.target.value)} className="rounded-xl border bg-white p-3 text-sm">
          <option value="">Choose section</option>{selectedExam?.sections.map(section => <option key={section.id} value={section.id}>{section.title}</option>)}
        </select>
      </div>

      {bank.length === 0 ? <Empty message="No saved questions yet." /> : bank.map(entry => (
        <article key={entry.id} className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">{entry.question_type}</span>
            <p className="mt-2 whitespace-pre-wrap text-sm font-medium text-slate-800">{entry.text}</p>
            {entry.question_type === 'MCQ' && <p className="mt-1 text-xs text-slate-500">{[entry.option_a, entry.option_b, entry.option_c, entry.option_d].filter(Boolean).join(' • ')}</p>}
          </div>
          <button type="button" onClick={() => void reuseQuestion(entry.id)} className="shrink-0 rounded-xl border border-blue-200 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50">Add to exam</button>
        </article>
      ))}
    </div>
  );
}

function SectionHeading({ title, detail }: { title: string; detail: string }) {
  return <div><h2 className="text-xl font-black text-slate-900">{title}</h2><p className="mt-1 text-sm text-slate-500">{detail}</p></div>;
}

function Empty({ message }: { message: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">{message}</div>;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
