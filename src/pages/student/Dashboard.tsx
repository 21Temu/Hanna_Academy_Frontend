import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BookOpen, Video, FileText, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../api/client';

type Material = {
  id: number;
  is_viewed: boolean;
};

type Course = {
  id: number;
  is_live: boolean;
  materials: Material[];
};

type Submission = {
  id: number;
  exam: number;
  exam_title: string;
  score: number;
  status: string;
  submitted_at: string;
  class_average: number | null;
};

type Exam = {
  id: number;
  title: string;
};

const chartColors = {
  blue: '#2563eb',
  indigo: '#4f46e5',
  emerald: '#10b981',
};

const chartTooltipStyle = {
  backgroundColor: 'var(--chart-tooltip-bg)',
  border: '1px solid var(--chart-tooltip-border)',
  borderRadius: '12px',
  color: 'var(--chart-tooltip-text)',
};

export default function StudentDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [availableExams, setAvailableExams] = useState<Exam[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/my-courses/'),
      api.get('/my-submissions/'),
      api.get('/my-exams/'),
    ])
      .then(([coursesResponse, submissionsResponse, examsResponse]) => {
        if (!active) return;
        setCourses(coursesResponse.data);
        setSubmissions(submissionsResponse.data);
        setAvailableExams(examsResponse.data);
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
    live: courses.filter(course => course.is_live).length,
    materials: courses.reduce((total, course) => total + (course.materials?.length || 0), 0),
  }), [courses]);

  const materialCount = stats.materials;
  const viewedMaterialCount = courses.reduce(
    (total, course) => total + (course.materials || []).filter(material => material.is_viewed).length,
    0
  );
  const availableExamIds = new Set(availableExams.map(exam => exam.id));
  const takenExamCount = new Set(
    submissions
      .filter(submission => availableExamIds.has(submission.exam))
      .map(submission => submission.exam)
  ).size;
  const materialCompletion = materialCount
    ? Math.round((viewedMaterialCount / materialCount) * 100)
    : 0;
  const examCompletion = availableExams.length
    ? Math.round((takenExamCount / availableExams.length) * 100)
    : 0;

  const gradedSubmissions = useMemo(
    () => submissions
      .filter(submission => submission.status === 'GRADED')
      .sort((left, right) => (
        new Date(left.submitted_at).getTime() - new Date(right.submitted_at).getTime()
      )),
    [submissions]
  );

  const progressData = useMemo(
    () => gradedSubmissions.slice(-6).map(submission => ({
      label: new Date(submission.submitted_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      examTitle: submission.exam_title,
      score: Number(submission.score),
    })),
    [gradedSubmissions]
  );

  const comparisonData = useMemo(
    () => gradedSubmissions.slice(-3).map(submission => ({
      label: submission.exam_title,
      myScore: Number(submission.score),
      classAverage: submission.class_average === null
        ? null
        : Number(submission.class_average),
    })),
    [gradedSubmissions]
  );

  const completionData = [
    { name: 'Materials viewed', completion: materialCompletion, fill: chartColors.blue },
    { name: 'Exams taken', completion: examCompletion, fill: chartColors.emerald },
  ];
  const nameLabel = localStorage.getItem('display_name') || 'Student';

  return (
    <div className="mx-auto max-w-6xl animate-in fade-in duration-500">
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-xl sm:p-8">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-50 blur-3xl" />
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-700">
            <Sparkles size={14} /> Student Dashboard
          </div>
          <h1 className="text-3xl font-black text-slate-900">
            Welcome back, <span className="text-blue-600">{nameLabel}</span>!
          </h1>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard icon={<BookOpen />} label="Courses" value={stats.courses} />
        <StatCard icon={<Video />} label="Live Classes" value={stats.live} />
        <StatCard icon={<FileText />} label="Materials" value={stats.materials} />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <ChartCard
          title="My Progress Over Time"
          description="Scores from your six most recent graded exams."
        >
          {progressData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={progressData} margin={{ top: 12, right: 12, bottom: 4, left: -12 }}>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fill: 'var(--chart-text)', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--chart-text)', fontSize: 12 }} tickFormatter={value => `${value}%`} />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={value => [`${Number(value).toFixed(1)}%`, 'Score']}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.examTitle || label}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  name="My score"
                  stroke={chartColors.blue}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <ChartEmptyState message="Graded exam scores will appear here when available." />
          )}
        </ChartCard>

        <ChartCard
          title="Course Completion"
          description="Materials viewed and available exams you have taken."
        >
          {materialCount || availableExams.length ? (
            <>
              <ResponsiveContainer width="100%" height={230}>
                <RadialBarChart
                  data={completionData}
                  cx="50%"
                  cy="50%"
                  innerRadius="24%"
                  outerRadius="95%"
                  startAngle={90}
                  endAngle={-270}
                  barSize={18}
                >
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar dataKey="completion" background cornerRadius={10} />
                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    formatter={value => [`${Number(value)}%`, 'Completion']}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-3">
                <CompletionLegend
                  color={chartColors.blue}
                  label="Materials viewed"
                  value={`${materialCompletion}%`}
                  detail={`${viewedMaterialCount} of ${materialCount}`}
                />
                <CompletionLegend
                  color={chartColors.emerald}
                  label="Exams taken"
                  value={`${examCompletion}%`}
                  detail={`${takenExamCount} of ${availableExams.length}`}
                />
              </div>
            </>
          ) : (
            <ChartEmptyState message="Enroll in courses to see your completion progress." />
          )}
        </ChartCard>

        <ChartCard
          title="My Score vs Class Average"
          description="A comparison across your three most recent graded exams."
        >
          {comparisonData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={comparisonData} margin={{ top: 12, right: 12, bottom: 4, left: -12 }}>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} interval={0} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--chart-text)', fontSize: 12 }} tickFormatter={value => `${value}%`} />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={value => [`${Number(value).toFixed(1)}%`]}
                />
                <Legend />
                <Bar dataKey="myScore" name="My score" fill={chartColors.blue} radius={[6, 6, 0, 0]} />
                <Bar dataKey="classAverage" name="Class average" fill={chartColors.indigo} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ChartEmptyState message="Your graded exams will be compared with the class average here." />
          )}
        </ChartCard>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
        <p className="text-2xl font-black text-slate-900">{value}</p>
      </div>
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
    <div className="flex h-[280px] items-center justify-center rounded-2xl bg-slate-50 px-6 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

function CompletionLegend({
  color,
  label,
  value,
  detail,
}: {
  color: string;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
        <p className="text-xs font-bold text-slate-600">{label}</p>
      </div>
      <p className="mt-1 text-xl font-black text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{detail}</p>
    </div>
  );
}
