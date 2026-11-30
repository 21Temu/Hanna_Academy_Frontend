import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BookOpen, GraduationCap, Video, Award, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../api/client';

type Course = {
  id: number;
  is_live: boolean;
};

type Student = {
  id: number;
  role: string;
  date_joined: string;
};

type Exam = {
  id: number;
  title: string;
  course_title: string;
  average_student_score: number | null;
  passed_submissions: number;
  failed_submissions: number;
};

const chartColors = {
  blue: '#2563eb',
  indigo: '#4f46e5',
  emerald: '#10b981',
  rose: '#f43f5e',
};

const chartTooltipStyle = {
  backgroundColor: 'var(--chart-tooltip-bg)',
  border: '1px solid var(--chart-tooltip-border)',
  borderRadius: '12px',
  color: 'var(--chart-tooltip-text)',
};

export default function TeacherDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [error, setError] = useState('');
  const [monthAnchor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const name = localStorage.getItem('display_name') || 'Hanna';

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/my-courses/'),
      api.get('/auth/users/'),
      api.get('/exams/'),
    ])
      .then(([coursesResponse, usersResponse, examsResponse]) => {
        if (!active) return;
        setCourses(coursesResponse.data);
        setStudents(usersResponse.data.filter((user: Student) => user.role === 'student'));
        setExams(examsResponse.data);
      })
      .catch(() => {
        if (active) setError('Could not load dashboard analytics. Please try again later.');
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => ({
    courses: courses.length,
    students: students.length,
    live: courses.filter(course => course.is_live).length,
    exams: exams.length,
  }), [courses, exams, students]);

  const averageScoreData = useMemo(
    () => exams
      .filter(exam => exam.average_student_score !== null)
      .map(exam => ({
        label: exam.title,
        courseTitle: exam.course_title,
        averageScore: Number(exam.average_student_score),
      })),
    [exams]
  );

  const passFailData = useMemo(() => {
    const passed = exams.reduce((total, exam) => total + exam.passed_submissions, 0);
    const failed = exams.reduce((total, exam) => total + exam.failed_submissions, 0);
    return [
      { name: 'Passed', value: passed, fill: chartColors.emerald },
      { name: 'Failed', value: failed, fill: chartColors.rose },
    ].filter(item => item.value > 0);
  }, [exams]);

  const enrollmentTrend = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const monthStart = new Date(
        monthAnchor.getFullYear(),
        monthAnchor.getMonth() - 5 + index,
        1
      );
      const nextMonthStart = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1);
      const count = students.filter(student => {
        const joinedAt = new Date(student.date_joined);
        return joinedAt >= monthStart && joinedAt < nextMonthStart;
      }).length;

      return {
        month: monthStart.toLocaleDateString(undefined, { month: 'short' }),
        enrollments: count,
      };
    });
  }, [monthAnchor, students]);

  return (
    <div className="mx-auto max-w-6xl animate-in fade-in duration-500">
      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-700">
          <Sparkles size={14} /> Teacher Overview
        </div>
        <h1 className="text-3xl font-black text-slate-900">Welcome back, {name}!</h1>
        <p className="mt-2 text-slate-500">Here is a quick summary of your academy&apos;s performance.</p>
      </div>

      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<BookOpen />} label="Total Courses" value={stats.courses} color="text-blue-600 bg-blue-50" />
        <StatCard icon={<GraduationCap />} label="Total Students" value={stats.students} color="text-emerald-600 bg-emerald-50" />
        <StatCard icon={<Video />} label="Live Classes" value={stats.live} color="text-rose-600 bg-rose-50" />
        <StatCard icon={<Award />} label="Exams Created" value={stats.exams} color="text-indigo-600 bg-indigo-50" />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <ChartCard
          title="Average Student Score per Exam"
          description="Average final score from graded submissions for each exam."
        >
          {averageScoreData.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={averageScoreData} margin={{ top: 12, right: 12, bottom: 4, left: -12 }}>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} interval={0} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--chart-text)', fontSize: 12 }} tickFormatter={value => `${value}%`} />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.courseTitle || label}
                  formatter={value => [`${Number(value).toFixed(1)}%`, 'Average score']}
                />
                <Bar dataKey="averageScore" name="Average score" fill={chartColors.blue} radius={[7, 7, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ChartEmptyState message="Graded exam averages will appear here when available." />
          )}
        </ChartCard>

        <ChartCard
          title="Exam Pass/Fail Rate"
          description="Share of passed and failed graded submissions across your exams."
        >
          {passFailData.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={passFailData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={100}
                  paddingAngle={4}
                  label={({ name, percent }) => (
                    `${name} ${((percent || 0) * 100).toFixed(0)}%`
                  )}
                >
                  {passFailData.map(entry => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <ChartEmptyState message="Pass and fail rates will appear after submissions are graded." />
          )}
        </ChartCard>

        <ChartCard
          title="Student Enrollment Trend"
          description="Number of students who joined in each of the last six months."
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={enrollmentTrend} margin={{ top: 12, right: 12, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fill: 'var(--chart-text)', fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fill: 'var(--chart-text)', fontSize: 12 }} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={value => [value, 'New students']} />
              <Line
                type="monotone"
                dataKey="enrollments"
                name="New students"
                stroke={chartColors.indigo}
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-start justify-between rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
      <div>
        <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
        <p className="mt-2 text-3xl font-black text-slate-900">{value}</p>
      </div>
      <div className={`rounded-2xl p-3 ${color}`}>{icon}</div>
    </div>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-black text-slate-900">{title}</h2>
      <p className="mb-4 mt-1 text-sm text-slate-500">{description}</p>
      {children}
    </section>
  );
}

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-[300px] items-center justify-center rounded-2xl bg-slate-50 px-6 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}
