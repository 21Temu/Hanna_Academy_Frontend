import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  Copy,
  KeyRound,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import api from '../../api/client';
import { showConfirmation } from '../../components/modalService';

type ManagedUser = {
  id: number;
  username: string;
  display_name: string;
  email: string;
  role: string;
  is_blocked: boolean;
};

type UserForm = {
  username: string;
  display_name: string;
  email: string;
  password: string;
};

const emptyForm: UserForm = {
  username: '',
  display_name: '',
  email: '',
  password: '',
};

export default function TeacherUsers() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [formData, setFormData] = useState<UserForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [message, setMessage] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users/');
      setUsers(res.data);
    } catch {
      setMessage('Failed to load students.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreateForm = () => {
    setFormMode('create');
    setSelectedUser(null);
    setFormData(emptyForm);
    setFormError('');
  };

  const openEditForm = (user: ManagedUser) => {
    setFormMode('edit');
    setSelectedUser(user);
    setFormData({
      username: user.username,
      display_name: user.display_name,
      email: user.email,
      password: '',
    });
    setFormError('');
  };

  const closeForm = () => {
    setFormMode(null);
    setSelectedUser(null);
    setFormData(emptyForm);
    setFormError('');
  };

  const saveUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setFormError('');
    try {
      if (formMode === 'create') {
        await api.post('/auth/users/create/', {
          ...formData,
          role: 'student',
        });
      } else if (selectedUser) {
        const profile = {
          username: formData.username,
          display_name: formData.display_name,
          email: formData.email,
        };
        await api.put(`/auth/users/${selectedUser.id}/`, profile);
      }
      closeForm();
      await fetchUsers();
      setMessage(formMode === 'create' ? 'Student added.' : 'Student updated.');
    } catch (error: any) {
      const responseData = error.response?.data;
      const detail = responseData
        ? Object.values(responseData).flat().join(' ')
        : 'Failed to save student.';
      setFormError(String(detail));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleBlock = async (user: ManagedUser) => {
    try {
      await api.patch(`/auth/users/${user.id}/block/`);
      await fetchUsers();
    } catch {
      setMessage('Failed to update student status.');
    }
  };

  const deleteUser = async (user: ManagedUser) => {
    const confirmed = await showConfirmation(
      `Delete ${user.display_name || user.username}?`,
      { title: 'Delete student', confirmLabel: 'Delete' }
    );
    if (!confirmed) return;
    try {
      await api.delete(`/auth/users/${user.id}/`);
      await fetchUsers();
      setMessage('Student deleted.');
    } catch {
      setMessage('Failed to delete student.');
    }
  };

  const regeneratePassword = async (user: ManagedUser) => {
    const confirmed = await showConfirmation(
      `Generate a new password for ${user.display_name || user.username}?`,
      { title: 'Regenerate password', confirmLabel: 'Generate password' }
    );
    if (!confirmed) return;
    try {
      const res = await api.post(
        `/auth/users/${user.id}/regenerate-password/`
      );
      setTemporaryPassword(res.data.temporary_password);
      setSelectedUser(user);
    } catch {
      setMessage('Failed to regenerate password.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-black">User Management</h1>
        <button
          onClick={openCreateForm}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white"
        >
          <UserPlus size={18} /> Add Student
        </button>
      </div>

      {message && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
          {message}
          <button onClick={() => setMessage('')} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-400">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr><td className="p-6 text-center text-slate-500" colSpan={3}>Loading students…</td></tr>
            ) : users.length === 0 ? (
              <tr><td className="p-6 text-center text-slate-500" colSpan={3}>No students found.</td></tr>
            ) : users.map(user => (
              <tr key={user.id}>
                <td className="p-4">
                  <p className="text-sm font-bold">{user.display_name || user.username}</p>
                  <p className="text-xs text-slate-500">{user.username} · {user.email || 'No email'}</p>
                </td>
                <td className="p-4">
                  {user.is_blocked ? (
                    <span className="flex gap-1 text-xs font-bold text-red-500"><ShieldAlert size={14} /> Blocked</span>
                  ) : (
                    <span className="flex gap-1 text-xs font-bold text-emerald-500"><ShieldCheck size={14} /> Active</span>
                  )}
                </td>
                <td className="space-x-3 p-4 text-right">
                  <button
                    onClick={() => openEditForm(user)}
                    aria-label={`Edit ${user.username}`}
                    title="Edit student"
                    className="text-slate-400 hover:text-blue-600"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => regeneratePassword(user)}
                    aria-label={`Regenerate password for ${user.username}`}
                    title="Regenerate password"
                    className="text-slate-400 hover:text-amber-600"
                  >
                    <KeyRound size={18} />
                  </button>
                  <button
                    onClick={() => toggleBlock(user)}
                    aria-label={`${user.is_blocked ? 'Unblock' : 'Block'} ${user.username}`}
                    title={user.is_blocked ? 'Unblock student' : 'Block student'}
                    className="text-slate-400 hover:text-amber-500"
                  >
                    <ShieldAlert size={18} />
                  </button>
                  <button
                    onClick={() => deleteUser(user)}
                    aria-label={`Delete ${user.username}`}
                    title="Delete student"
                    className="text-slate-400 hover:text-red-500"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {formMode && (
        <Modal
          title={formMode === 'create' ? 'Add Student' : 'Edit Student'}
          onClose={closeForm}
        >
          <form onSubmit={saveUser} className="space-y-4">
            <label className="block text-xs font-bold text-slate-600">
              Full name
              <input
                required
                value={formData.display_name}
                onChange={event => setFormData({ ...formData, display_name: event.target.value })}
                className="mt-1 w-full rounded-xl border p-3 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-bold text-slate-600">
              Username
              <input
                required
                value={formData.username}
                onChange={event => setFormData({ ...formData, username: event.target.value })}
                className="mt-1 w-full rounded-xl border p-3 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-bold text-slate-600">
              Email
              <input
                type="email"
                value={formData.email}
                onChange={event => setFormData({ ...formData, email: event.target.value })}
                className="mt-1 w-full rounded-xl border p-3 text-sm font-normal"
              />
            </label>
            {formMode === 'create' && (
              <label className="block text-xs font-bold text-slate-600">
                Initial password
                <input
                  type="password"
                  required
                  minLength={8}
                  value={formData.password}
                  onChange={event => setFormData({ ...formData, password: event.target.value })}
                  className="mt-1 w-full rounded-xl border p-3 text-sm font-normal"
                />
              </label>
            )}
            {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white disabled:opacity-50"
            >
              {isSaving ? 'Saving…' : formMode === 'create' ? 'Create student' : 'Save changes'}
            </button>
          </form>
        </Modal>
      )}

      {temporaryPassword && selectedUser && (
        <Modal
          title="Temporary password generated"
          onClose={() => {
            setTemporaryPassword('');
            setSelectedUser(null);
          }}
        >
          <p className="mb-3 text-sm text-slate-600">
            Share this password with {selectedUser.display_name || selectedUser.username}. It will not be shown again.
          </p>
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-3">
            <code className="flex-1 select-all break-all text-sm">{temporaryPassword}</code>
            <button
              onClick={() => navigator.clipboard.writeText(temporaryPassword)}
              aria-label="Copy temporary password"
              title="Copy password"
              className="rounded-lg bg-white p-2 text-slate-600 hover:text-blue-600"
            >
              <Copy size={16} />
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900">{title}</h2>
          <button onClick={onClose} aria-label="Close dialog" className="rounded-full bg-slate-100 p-1.5 text-slate-500">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
