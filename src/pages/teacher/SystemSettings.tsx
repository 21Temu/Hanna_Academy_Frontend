import { useEffect, useState } from 'react';
import {
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Clock,
  ScrollText,
  RefreshCw,
  X,
} from 'lucide-react';
import api from '../../api/client';

const defaultMaintenanceMessage =
  'The system is under maintenance. Please try again later.';

type Settings = {
  students_login_locked: boolean;
  maintenance_message: string;
  idle_timeout_minutes: number;
  updated_at: string;
};

type AuditEvent = {
  id: number;
  actor_username: string;
  actor_role: string;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
};

function getErrorMessage(error: any) {
  const data = error.response?.data;
  if (typeof data?.detail === 'string') return data.detail;
  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) => {
        const text = Array.isArray(messages) ? messages.join(' ') : String(messages);
        return `${field}: ${text}`;
      })
      .join(' ');
  }
  return 'The setting could not be saved. Check your connection and try again.';
}

export default function TeacherSystemSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [isLockDialogOpen, setIsLockDialogOpen] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState(defaultMaintenanceMessage);
  const [idleTimeout, setIdleTimeout] = useState(30);

  const loadPageData = async () => {
    try {
      const [settingsResponse, logsResponse] = await Promise.all([
        api.get('/auth/system-settings/'),
        api.get('/auth/system-logs/'),
      ]);
      setError('');
      const currentSettings = settingsResponse.data as Settings;
      setSettings(currentSettings);
      setMaintenanceMessage(currentSettings.maintenance_message);
      setIdleTimeout(currentSettings.idle_timeout_minutes);
      setEvents(logsResponse.data);
      localStorage.setItem(
        'idle_timeout_minutes',
        String(currentSettings.idle_timeout_minutes)
      );
      window.dispatchEvent(new Event('idle-timeout-updated'));
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPageData();
  }, []);

  const saveSettings = async (
    values: Partial<Pick<Settings, 'students_login_locked' | 'maintenance_message' | 'idle_timeout_minutes'>>
  ) => {
    setIsSaving(true);
    setError('');
    setSaved(false);
    try {
      const response = await api.patch('/auth/system-settings/', values);
      const updatedSettings = response.data as Settings;
      setSettings(updatedSettings);
      setMaintenanceMessage(updatedSettings.maintenance_message);
      setIdleTimeout(updatedSettings.idle_timeout_minutes);
      localStorage.setItem(
        'idle_timeout_minutes',
        String(updatedSettings.idle_timeout_minutes)
      );
      window.dispatchEvent(new Event('idle-timeout-updated'));
      setSaved(true);
      setIsLockDialogOpen(false);
      const logsResponse = await api.get('/auth/system-logs/');
      setEvents(logsResponse.data);
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleStudentLoginLock = () => {
    if (!settings) return;
    if (settings.students_login_locked) {
      saveSettings({ students_login_locked: false });
    } else {
      setMaintenanceMessage(
        settings.maintenance_message || defaultMaintenanceMessage
      );
      setIsLockDialogOpen(true);
    }
  };

  const saveIdleTimeout = () => {
    if (!Number.isInteger(idleTimeout) || idleTimeout < 1 || idleTimeout > 1440) {
      setError('Idle timeout must be between 1 and 1440 minutes.');
      return;
    }
    saveSettings({ idle_timeout_minutes: idleTimeout });
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-3xl border border-slate-100 bg-white shadow-sm">
        <Loader2 className="animate-spin text-blue-600" size={28} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7 text-slate-900">
      {/* HEADER */}
      <header>
        <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
          <Sparkles className="h-3.5 w-3.5 text-blue-600" />
          <span>Platform Controls</span>
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          System Settings
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500">
          These settings apply to students and teachers. Recent system activity is recorded below.
        </p>
      </header>

      {/* STUDENT LOGIN LOCK */}
      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-8">
        <div className="flex items-start gap-4">
          <div
            className={`rounded-2xl border p-3.5 ${
              settings?.students_login_locked
                ? 'border-amber-200 bg-amber-50 text-amber-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {settings?.students_login_locked ? (
              <LockKeyhole size={24} />
            ) : (
              <ShieldCheck size={24} />
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-extrabold text-slate-900">
              Student login lock
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-600">
              {settings?.students_login_locked
                ? 'New student logins are currently blocked.'
                : 'Students can currently log in normally.'}
            </p>
            <p className="mt-3 text-xs font-medium leading-5 text-slate-500">
              Existing sessions continue. Teachers are not affected. The message shown to students at login is:
            </p>
            <blockquote className="mt-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-sm font-medium text-slate-700">
              {settings?.maintenance_message}
            </blockquote>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <span
            className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
              settings?.students_login_locked
                ? 'border border-amber-200 bg-amber-50 text-amber-700'
                : 'border border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {settings?.students_login_locked
              ? 'Student login locked'
              : 'Student login enabled'}
          </span>
          <button
            type="button"
            disabled={isSaving}
            onClick={toggleStudentLoginLock}
            className={`rounded-2xl px-5 py-3 text-xs font-bold text-white shadow-md transition disabled:opacity-50 ${
              settings?.students_login_locked
                ? 'bg-emerald-600 shadow-emerald-500/20 hover:bg-emerald-700'
                : 'bg-amber-600 shadow-amber-500/20 hover:bg-amber-700'
            }`}
          >
            {isSaving
              ? 'Saving…'
              : settings?.students_login_locked
                ? 'Allow student logins'
                : 'Lock new student logins'}
          </button>
        </div>
      </section>

      {/* INACTIVE SESSION TIMEOUT */}
      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-8">
        <div className="mb-4 flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Inactive session timeout
            </h2>
            <p className="mt-1 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
              After this much inactivity, students and teachers must sign in again.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3.5">
          <label className="text-xs font-bold text-slate-700">
            Timeout in minutes
            <input
              type="number"
              min={1}
              max={1440}
              step={1}
              value={idleTimeout}
              onChange={event => setIdleTimeout(Number(event.target.value))}
              className="mt-1.5 block w-40 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
            />
          </label>
          <button
            type="button"
            disabled={isSaving}
            onClick={saveIdleTimeout}
            className="rounded-2xl bg-blue-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700 disabled:opacity-50"
          >
            {isSaving ? 'Saving…' : 'Save timeout'}
          </button>
        </div>
      </section>

      {/* SYSTEM LOGS */}
      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-8">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
              <ScrollText className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              System logs
            </h2>
          </div>
          <button
            type="button"
            onClick={loadPageData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {events.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs font-medium text-slate-500">
            No system events recorded yet.
          </p>
        ) : (
          <div className="max-h-[28rem] space-y-2.5 overflow-y-auto pr-1">
            {events.map(event => (
              <article
                key={event.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition hover:border-blue-200 hover:bg-white"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="text-sm font-extrabold text-slate-900">
                    {event.action.replaceAll('_', ' ')}
                  </p>
                  <time className="text-xs font-medium text-slate-500">
                    {new Date(event.created_at).toLocaleString()}
                  </time>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {event.actor_username || 'System'}
                  {event.actor_role ? ` · ${event.actor_role}` : ''}
                </p>
                {Object.keys(event.details).length > 0 && (
                  <p className="mt-1 break-words text-xs font-medium text-slate-500">
                    {Object.entries(event.details)
                      .map(([key, value]) => `${key.replaceAll('_', ' ')}: ${String(value)}`)
                      .join(' · ')}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {saved && (
        <p
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-semibold text-emerald-800"
        >
          System setting saved.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm font-semibold text-rose-700"
        >
          {error}
        </p>
      )}

      {/* LOCK DIALOG MODAL */}
      {isLockDialogOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <form
            onSubmit={event => {
              event.preventDefault();
              saveSettings({
                students_login_locked: true,
                maintenance_message: maintenanceMessage.trim(),
              });
            }}
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-blue-700 px-6 py-6 text-white">
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-200">
                    Access Control
                  </p>
                  <h2 className="mt-1 text-xl font-black tracking-tight">
                    Lock student logins?
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLockDialogOpen(false)}
                  className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="p-6">
              <p className="mb-4 text-sm font-medium text-slate-600">
                New student logins will be blocked. Existing sessions will remain active.
              </p>
              <label className="block text-xs font-bold text-slate-700">
                Message shown on the student login page
                <textarea
                  required
                  maxLength={500}
                  value={maintenanceMessage}
                  onChange={event => setMaintenanceMessage(event.target.value)}
                  rows={3}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm font-normal text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
                />
              </label>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsLockDialogOpen(false)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !maintenanceMessage.trim()}
                  className="rounded-2xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-amber-500/20 transition hover:bg-amber-700 disabled:opacity-50"
                >
                  {isSaving ? 'Saving…' : 'Lock student logins'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}