import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, Outlet, useNavigate, Navigate } from 'react-router-dom';
import { Menu, X, GraduationCap, LogOut, PanelLeftClose, PanelLeftOpen, Settings, Loader2, Bell } from 'lucide-react';
import api from '../api/client';
import ThemeToggle from '../components/ThemeToggle';
import LanguageToggle from '../components/LanguageToggle';

export default function DashboardLayout({ role, navItems }: { role: 'student' | 'teacher', navItems: any[] }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [studentActivated, setStudentActivated] = useState<boolean | null>(null);
  const [paymentStatusError, setPaymentStatusError] = useState('');
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [idleTimeoutMinutes, setIdleTimeoutMinutes] = useState(() => {
    const stored = Number(localStorage.getItem('idle_timeout_minutes') || 30);
    return Number.isInteger(stored) && stored >= 1 ? stored : 30;
  });
  const idleTimer = useRef<number | null>(null);
  const name = localStorage.getItem('display_name') || 'User';
  const isActivationPage = location.pathname === '/student/activation';
  const isAIAssistantPage = location.pathname === `/${role}/ai`;

  useEffect(() => {
    if (role !== 'student' || !localStorage.getItem('access_token')) return;

    let disposed = false;
    const checkActivation = async () => {
      try {
        const response = await api.get('/auth/payment/portal/');
        if (disposed) return;
        setStudentActivated(response.data.is_activated);
        setPaymentStatusError('');
      } catch {
        if (disposed) return;
        setStudentActivated(null);
        setPaymentStatusError('Could not verify account activation. Check your connection and retry.');
      }
    };

    void checkActivation();
    const checkInterval = window.setInterval(() => void checkActivation(), 30_000);
    window.addEventListener('payment-status-updated', checkActivation);
    return () => {
      disposed = true;
      window.clearInterval(checkInterval);
      window.removeEventListener('payment-status-updated', checkActivation);
    };
  }, [role]);

  useEffect(() => {
    if (!localStorage.getItem('access_token')) return;
    if (role === 'student' && studentActivated !== true) return;

    let disposed = false;
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications/');
        if (!disposed) {
          setUnreadNotifications(
            response.data.filter((notification: { read_at: string | null }) => !notification.read_at).length
          );
        }
      } catch {
        if (!disposed) setUnreadNotifications(0);
      }
    };

    void fetchNotifications();
    const interval = window.setInterval(() => void fetchNotifications(), 30_000);
    window.addEventListener('focus', fetchNotifications);
    window.addEventListener('notifications-updated', fetchNotifications);
    return () => {
      disposed = true;
      window.clearInterval(interval);
      window.removeEventListener('focus', fetchNotifications);
      window.removeEventListener('notifications-updated', fetchNotifications);
    };
  }, [role, studentActivated]);

  const clearIdleTimer = () => {
    if (idleTimer.current !== null) {
      window.clearTimeout(idleTimer.current);
      idleTimer.current = null;
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('access_token')) return;

    const timeoutMs = idleTimeoutMinutes * 60 * 1000;
    const heartbeatIntervalMs = Math.min(60_000, Math.max(5_000, timeoutMs / 3));
    let lastSavedActivity = 0;
    let disposed = false;

    const expireSession = async () => {
      try {
        await api.post('/auth/logout/');
      } catch {
        // The server may already have expired this idle session.
      }
      if (disposed) return;
      localStorage.clear();
      localStorage.setItem(
        'session_expired_message',
        'Your session expired due to inactivity. Please sign in again.'
      );
      navigate('/login', { replace: true });
    };

    const scheduleExpiry = () => {
      clearIdleTimer();
      const lastActivity = Number(localStorage.getItem('last_user_activity')) || Date.now();
      const remaining = timeoutMs - (Date.now() - lastActivity);
      if (remaining <= 0) {
        void expireSession();
        return;
      }
      idleTimer.current = window.setTimeout(() => {
        void expireSession();
      }, remaining);
    };

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastSavedActivity >= 1000) {
        localStorage.setItem('last_user_activity', String(now));
        lastSavedActivity = now;
        scheduleExpiry();
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'last_user_activity') {
        scheduleExpiry();
      } else if (event.key === 'idle_timeout_minutes' && event.newValue) {
        const updated = Number(event.newValue);
        if (Number.isInteger(updated) && updated >= 1) {
          setIdleTimeoutMinutes(updated);
        }
      } else if (event.key === null && !localStorage.getItem('access_token')) {
        navigate('/login', { replace: true });
      }
    };

    const handleTimeoutUpdate = () => {
      const updated = Number(localStorage.getItem('idle_timeout_minutes'));
      if (Number.isInteger(updated) && updated >= 1) {
        setIdleTimeoutMinutes(updated);
      }
    };

    scheduleExpiry();
    const heartbeatInterval = window.setInterval(() => {
      const lastActivity = Number(localStorage.getItem('last_user_activity')) || 0;
      if (Date.now() - lastActivity < heartbeatIntervalMs * 2) {
        void api.post('/auth/session/heartbeat/').catch(() => undefined);
      }
    }, heartbeatIntervalMs);
    window.addEventListener('pointerdown', recordActivity);
    window.addEventListener('pointermove', recordActivity, { passive: true });
    window.addEventListener('keydown', recordActivity);
    window.addEventListener('scroll', recordActivity, { passive: true });
    window.addEventListener('touchstart', recordActivity, { passive: true });
    window.addEventListener('storage', handleStorage);
    window.addEventListener('idle-timeout-updated', handleTimeoutUpdate);

    return () => {
      disposed = true;
      clearIdleTimer();
      window.clearInterval(heartbeatInterval);
      window.removeEventListener('pointerdown', recordActivity);
      window.removeEventListener('pointermove', recordActivity);
      window.removeEventListener('keydown', recordActivity);
      window.removeEventListener('scroll', recordActivity);
      window.removeEventListener('touchstart', recordActivity);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('idle-timeout-updated', handleTimeoutUpdate);
    };
  }, [idleTimeoutMinutes, navigate]);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout/');
    } catch {
      // Clear local credentials even if the server is unavailable.
    }
    localStorage.clear();
    navigate('/');
  };

  const visibleNavItems = role === 'student' && studentActivated !== true
    ? navItems.filter(item => (
      item.path === '/student/activation' || item.path === '/student/ai'
    ))
    : navItems;

  if (role === 'student' && localStorage.getItem('access_token')) {
    if (studentActivated === null && !isActivationPage && !isAIAssistantPage) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
          <Loader2 className="animate-spin text-blue-600" size={30} />
          <p className="text-sm text-slate-600">
            {paymentStatusError || 'Checking account activation…'}
          </p>
          {paymentStatusError && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('payment-status-updated'))}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white"
            >
              Retry
            </button>
          )}
        </div>
      );
    }
    if (studentActivated === false && !isActivationPage && !isAIAssistantPage) {
      return <Navigate to="/student/activation" replace />;
    }
  }

  return (
    <div className="flex h-screen bg-slate-50/60 font-sans">
      {/* Mobile Overlay */}
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}

      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 bg-white border-r border-slate-200/80 transform transition-all duration-300 lg:relative lg:translate-x-0 flex flex-col ${mobileOpen ? 'translate-x-0 w-72' : '-translate-x-full'} ${isCollapsed ? 'lg:w-20' : 'lg:w-72'}`}>
        <div className={`border-b border-slate-100 py-6 ${isCollapsed ? 'lg:px-3' : 'px-6'}`}>
          <div className={`flex items-center ${isCollapsed ? 'lg:flex-col lg:gap-4' : 'justify-between gap-2'}`}>
            <Link to="/" className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div className={`min-w-0 ${isCollapsed ? 'lg:hidden' : ''}`}>
                <h2 className="truncate text-base font-black text-slate-900">{role === 'teacher' ? 'Hanna' : 'Student'}<span className="text-blue-600">Portal</span></h2>
              </div>
            </Link>
            <button onClick={() => setIsCollapsed(!isCollapsed)} className="hidden lg:flex text-slate-400 hover:text-blue-600">
              {isCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </button>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-500"><X size={20} /></button>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
          {visibleNavItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 rounded-2xl py-3 text-xs font-bold transition-all ${isCollapsed ? 'lg:justify-center px-2' : 'px-4'} ${active ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}>
                <item.icon size={18} />
                <span className={isCollapsed ? 'lg:hidden' : ''}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full rounded-2xl p-3 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors">
            <LogOut size={18} />
            <span className={isCollapsed ? 'lg:hidden' : ''}>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* TOPBAR */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-30">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden text-slate-600"><Menu size={24} /></button>
          <div className="flex items-center gap-4 ml-auto">
            <LanguageToggle />
            <ThemeToggle />
            <span className="text-sm font-bold text-slate-700 hidden sm:block">Hello, {name}</span>
            {(role === 'teacher' || studentActivated === true) && (
              <Link to={`/${role}/hub`} aria-label={`${unreadNotifications} unread notifications`} className="relative text-slate-500 hover:text-blue-600">
                <Bell size={20} />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-2 -top-2 min-w-4 rounded-full bg-red-500 px-1 text-center text-[10px] font-bold text-white">
                    {unreadNotifications > 99 ? '99+' : unreadNotifications}
                  </span>
                )}
              </Link>
            )}
            <div className="w-9 h-9 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">{name.charAt(0)}</div>
            <Link to={`/${role}/settings`} className="text-slate-400 hover:text-blue-600"><Settings size={20} /></Link>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}