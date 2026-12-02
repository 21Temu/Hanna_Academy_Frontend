import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../api/client";
import ThemeToggle from "../components/ThemeToggle";
import { 
  BookOpen, 
  Video, 
  ClipboardCheck,
  Sparkles, 
  ArrowRight, 
  GraduationCap,
  UserRound,
  Database
} from "lucide-react";

type HomepageStats = {
  students: number;
  courses: number;
  exams: number;
};

export default function Homepage() {
  const [stats, setStats] = useState<HomepageStats | null>(null);
  const [statsUnavailable, setStatsUnavailable] = useState(false);

  useEffect(() => {
    let active = true;

    axios.get<HomepageStats>(`${API_BASE_URL}/public/stats/`, { timeout: 10000 })
      .then(({ data }) => {
        if (active) setStats(data);
      })
      .catch(() => {
        if (active) setStatsUnavailable(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    { label: "Enrolled students", value: stats?.students },
    { label: "Courses", value: stats?.courses },
    { label: "Published exams", value: stats?.exams },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-brand-500 selection:text-white relative overflow-hidden">
      
      {/* Dynamic Background Accents */}
      <div className="absolute -top-40 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-blue-100/70 via-indigo-50/50 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] bg-gradient-to-tr from-cyan-100/60 via-sky-50/40 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Navigation */}
      <nav className="relative z-50 max-w-7xl mx-auto px-6 lg:px-8 py-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-xl shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900">
            Hanna<span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Academy</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/login"
            className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="hidden rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:inline-flex"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-12 pb-20 md:pt-20 md:pb-28 flex flex-col items-center text-center">
        
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold tracking-wider uppercase mb-8 shadow-sm">
          <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
          <span>An online learning platform</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-5xl mb-8">
          Learn Directly from{" "}
          <span className="relative inline-block">
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Hanna Minwyelet
            </span>
            <svg className="absolute -bottom-2 left-0 w-full h-3 text-blue-200" viewBox="0 0 100 20" preserveAspectRatio="none">
              <path d="M0 15 Q 50 0 100 15" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
            </svg>
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 font-normal leading-relaxed">
          Join courses, attend live lessons, access teacher-shared materials, and take exams in one learning space.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md">
          <Link
            to="/student"
            className="w-full sm:w-auto min-w-[190px] group inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl transition-all duration-300 shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Student Portal</span>
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>

          <Link
            to="/teacher"
            className="w-full sm:w-auto min-w-[190px] inline-flex items-center justify-center px-8 py-4 text-base font-bold text-slate-800 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Teacher Portal</span>
          </Link>
        </div>

        {/* Stats Strip */}
        <div className="mt-16 w-full max-w-4xl border-t border-slate-100 pt-10">
          <div className="mb-5 flex flex-wrap items-center justify-center gap-3 sm:justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600">Hanna Academy totals</h2>
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              <Database className="h-4 w-4" />
              Counts from the database
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3" aria-live="polite">
            {statCards.map(stat => (
              <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
                <div className="text-3xl font-black text-slate-900">
                  {stat.value === undefined ? "—" : new Intl.NumberFormat().format(stat.value)}
                </div>
                <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
        {statsUnavailable && (
          <p role="status" className="mt-3 text-sm text-slate-500">
            Could not load platform totals. Check that the backend is running and connected to the expected database.
          </p>
        )}

        <section className="mt-20 w-full max-w-5xl text-left">
          <div className="mb-7 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700">
              <Video className="h-4 w-4" />
              Platform tour
            </span>
            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              Get to know Hanna Academy
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              Take a quick look at the learning tools, courses, and live classes waiting for you.
            </p>
          </div>
          <div className="mx-auto max-w-xl rounded-[2rem] border border-slate-800 bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950 p-2 shadow-2xl shadow-indigo-200/60">
            <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-black">
              <iframe
                className="absolute inset-0 h-full w-full"
                src="https://www.youtube-nocookie.com/embed/OHz0xIR8uwI?rel=0"
                title="Hanna Academy platform introduction"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </section>
      </main>

      {/* Platform features */}
      <section className="relative z-10 py-24 bg-slate-50/70 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
              A clear place to learn and teach
            </h2>
            <p className="text-slate-600 text-base">
              Explore the tools already available in Hanna Academy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="group p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-sm">
                <Video className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                Live Classes
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Join scheduled live video sessions with your teacher through integrated Jitsi rooms.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-indigo-300 transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">
                Courses and Materials
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Enroll in courses and access learning materials shared by your teachers.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300 shadow-sm">
                <ClipboardCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-emerald-600 transition-colors">
                Exams and Feedback
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Take online exams, review your scores, and see feedback from your teacher.
              </p>
            </div>

          </div>
        </div>
      </section>

      <section className="relative z-10 overflow-hidden bg-white py-24">
        <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
              <Sparkles className="h-4 w-4" />
              Getting started
            </span>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
              Your learning journey, step by step
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              The platform brings your courses, live lessons, and assessments together.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Create your account",
                description: "Register as a student or teacher and sign in to your portal.",
                icon: UserRound,
              },
              {
                step: "02",
                title: "Join a course",
                description: "Find your courses, review shared materials, and join scheduled live classes.",
                icon: BookOpen,
              },
              {
                step: "03",
                title: "Learn and progress",
                description: "Complete available exams and review your results and teacher feedback.",
                icon: ClipboardCheck,
              },
            ].map(item => (
              <article key={item.step} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black tracking-widest text-blue-600">{item.step}</span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <item.icon className="h-6 w-6" />
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 px-6 pb-20 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 px-8 py-10 text-center shadow-xl shadow-indigo-200/60 md:flex-row md:px-12 md:text-left">
          <div>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Ready to get started?</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
              Create an account to access courses, lessons, and assessments.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Create an account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Simple Clean Footer */}
      <footer className="relative z-10 border-t border-slate-200 py-8 text-center text-xs text-slate-500 font-medium">
        <p>© {new Date().getFullYear()} Hanna Academy. All rights reserved.</p>
      </footer>
    </div>
  );
}