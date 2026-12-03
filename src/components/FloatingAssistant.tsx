import { Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function FloatingAssistant() {
  const role = localStorage.getItem('user_role');
  const location = useLocation();
  const assistantPath = role === 'student' || role === 'teacher' ? `/${role}/ai` : '/login';

  if (location.pathname === assistantPath && assistantPath !== '/login') {
    return null;
  }

  return (
    <Link
      to={assistantPath}
      aria-label="Open Hanna AI assistant"
      className="hanna-bot fixed bottom-6 right-6 z-[60] flex items-end gap-3"
    >
      <span className="hanna-bot__bubble">
        <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-blue-600">
          <Sparkles size={12} /> Hanna AI
        </span>
        <span className="mt-1 block text-xs font-semibold text-slate-700">Need a hand? Let&apos;s talk.</span>
      </span>
      <span className="hanna-bot__button">
        <span className="hanna-bot__halo" />
        <TeachingRobotIcon />
        <span className="hanna-bot__legs"><i /><i /></span>
        <span className="hanna-bot__status" />
      </span>
    </Link>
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
