import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CreditCard,
  Download,
  Eye,
  Loader2,
  Plus,
  X,
  Sparkles,
  Wallet,
  Building2,
  Receipt,
  CalendarClock,
  ChevronDown,
} from 'lucide-react';
import api from '../../api/client';

type BankAccount = {
  id: number;
  bank_name: string;
  account_holder: string;
  account_number: string;
  branch_name: string;
  instructions: string;
  is_active: boolean;
};

type Payment = {
  id: number;
  student_name: string;
  amount: string;
  currency: string;
  period_count: number;
  period_unit: 'DAYS' | 'MONTHS';
  bank_name_snapshot: string;
  account_number_snapshot: string;
  transaction_reference: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejection_reason: string;
  submitted_at: string;
  reviewed_at: string | null;
  valid_until: string | null;
  receipt_endpoint: string;
};

type PaymentStatusFilter = 'ALL' | Payment['status'];

type PaymentSettings = {
  activation_fee: string;
  activation_currency: string;
  activation_period_count: number;
  activation_period_unit: 'DAYS' | 'MONTHS';
};

type ReceiptPreview = {
  url: string;
  contentType: string;
  paymentId: number;
};

const emptyAccount = {
  bank_name: '',
  account_holder: '',
  account_number: '',
  branch_name: '',
  instructions: '',
};

function getErrorMessage(error: any) {
  const data = error.response?.data;
  if (typeof data?.detail === 'string') return data.detail;
  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) =>
        `${field}: ${Array.isArray(messages) ? messages.join(' ') : String(messages)}`
      )
      .join(' ');
  }
  return 'The request failed. Check your connection and try again.';
}

export default function TeacherPayments() {
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [fee, setFee] = useState('100.00');
  const [periodCount, setPeriodCount] = useState('1');
  const [periodUnit, setPeriodUnit] = useState<'DAYS' | 'MONTHS'>('MONTHS');
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expandedPaymentIds, setExpandedPaymentIds] = useState<Record<number, boolean>>({});
  const [paymentStatusFilter, setPaymentStatusFilter] =
    useState<PaymentStatusFilter>('ALL');
  const [accountForm, setAccountForm] = useState(emptyAccount);
  const [rejectionReasons, setRejectionReasons] = useState<Record<number, string>>({});
  const [receiptPreview, setReceiptPreview] = useState<ReceiptPreview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savingPaymentId, setSavingPaymentId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const togglePaymentDetails = (paymentId: number) => {
    setExpandedPaymentIds(prev => ({
      ...prev,
      [paymentId]: !prev[paymentId],
    }));
  };

  const loadPaymentHistory = async (statusFilter = paymentStatusFilter) => {
    try {
      const response = await api.get('/auth/payment/reviews/', {
        params: { status: statusFilter },
      });
      setPayments(response.data);
      setError('');
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    }
  };

  const loadData = async () => {
    try {
      const [settingsResponse, accountsResponse] = await Promise.all([
        api.get('/auth/payment/settings/'),
        api.get('/auth/payment/bank-accounts/'),
      ]);
      setSettings(settingsResponse.data);
      setFee(settingsResponse.data.activation_fee);
      setPeriodCount(String(settingsResponse.data.activation_period_count));
      setPeriodUnit(settingsResponse.data.activation_period_unit);
      setAccounts(accountsResponse.data);
      setError('');
      await loadPaymentHistory();
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    if (!receiptPreview) return;
    return () => URL.revokeObjectURL(receiptPreview.url);
  }, [receiptPreview]);

  const saveFee = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(fee);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter an activation fee greater than zero.');
      return;
    }
    const count = Number(periodCount);
    const maximum = periodUnit === 'DAYS' ? 3650 : 120;
    if (!Number.isInteger(count) || count < 1 || count > maximum) {
      setError(`Enter a whole-number period between 1 and ${maximum}.`);
      return;
    }
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await api.patch('/auth/payment/settings/', {
        activation_fee: amount.toFixed(2),
        activation_period_count: Number(periodCount),
        activation_period_unit: periodUnit,
      });
      setSettings(response.data);
      setFee(response.data.activation_fee);
      setPeriodCount(String(response.data.activation_period_count));
      setPeriodUnit(response.data.activation_period_unit);
      setMessage('Activation fee updated.');
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const addAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      await api.post('/auth/payment/bank-accounts/', accountForm);
      setAccountForm(emptyAccount);
      setMessage('Bank account added.');
      await loadData();
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const setAccountActive = async (account: BankAccount) => {
    setIsSaving(true);
    setError('');
    try {
      await api.patch(`/auth/payment/bank-accounts/${account.id}/`, {
        is_active: !account.is_active,
      });
      await loadData();
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const reviewPayment = async (payment: Payment, status: 'APPROVED' | 'REJECTED') => {
    const rejection_reason = rejectionReasons[payment.id]?.trim() || '';
    if (status === 'REJECTED' && !rejection_reason) {
      setError('Add a rejection reason before rejecting a payment.');
      return;
    }
    setSavingPaymentId(payment.id);
    setError('');
    try {
      const response = await api.patch(`/auth/payment/reviews/${payment.id}/`, {
        status,
        rejection_reason,
      });
      setMessage(
        status === 'APPROVED'
          ? `${payment.student_name}'s access is active through ${new Date(response.data.valid_until).toLocaleString()}.`
          : `Payment from ${payment.student_name} was rejected.`
      );
      await loadPaymentHistory();
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setSavingPaymentId(null);
    }
  };

  const fetchReceipt = async (payment: Payment) => {
    const response = await api.get(payment.receipt_endpoint, {
      responseType: 'blob',
    });
    const contentType = response.headers['content-type'] || response.data.type;
    return new Blob([response.data], { type: contentType });
  };

  const viewReceipt = async (payment: Payment) => {
    try {
      const blob = await fetchReceipt(payment);
      const url = URL.createObjectURL(blob);
      setReceiptPreview({
        url,
        contentType: blob.type,
        paymentId: payment.id,
      });
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    }
  };

  const downloadReceipt = async (payment: Payment) => {
    try {
      const blob = await fetchReceipt(payment);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payment-receipt-${payment.id}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-3xl border border-slate-100 bg-white shadow-sm">
        <Loader2 className="animate-spin text-blue-600" size={28} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7 text-slate-900">
      {/* HEADER */}
      <header>
        <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
          <Sparkles className="h-3.5 w-3.5 text-blue-600" />
          <span>Billing &amp; Verification</span>
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          Account Payments
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500">
          Set the activation fee, manage bank transfer accounts, and review student receipts.
        </p>
      </header>

      {message && (
        <p
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3.5 text-sm font-semibold text-emerald-800"
        >
          {message}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3.5 text-sm font-semibold text-rose-700"
        >
          {error}
        </p>
      )}

      {/* ACTIVATION FEE */}
      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-7">
        <div className="mb-5 flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Activation fee
            </h2>
            <p className="mt-1 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
              Students pay this amount for each period. Early renewals extend from the current paid-through date.
            </p>
          </div>
        </div>

        <form onSubmit={saveFee} className="flex flex-wrap items-end gap-4">
          <label className="text-xs font-bold text-slate-700">
            Amount (Birr)
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={fee}
              onChange={event => setFee(event.target.value)}
              className="mt-1.5 block w-40 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Every
            <input
              type="number"
              min="1"
              max={periodUnit === 'DAYS' ? 3650 : 120}
              step="1"
              required
              value={periodCount}
              onChange={event => setPeriodCount(event.target.value)}
              className="mt-1.5 block w-28 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Period unit
            <select
              value={periodUnit}
              onChange={event => {
                if (event.target.value === 'DAYS' || event.target.value === 'MONTHS') {
                  setPeriodUnit(event.target.value);
                }
              }}
              className="mt-1.5 block rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="MONTHS">Calendar months</option>
              <option value="DAYS">Days</option>
            </select>
          </label>
          <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-extrabold text-slate-600">
            {settings?.activation_currency || 'ETB'}
          </span>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-2xl bg-blue-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700 disabled:opacity-50"
          >
            Save fee
          </button>
        </form>
      </section>

      {/* TRANSFER ACCOUNTS & PAYMENT HISTORY */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-7">
          <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
              <Building2 className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Transfer accounts
            </h2>
          </div>

          {accounts.length === 0 ? (
            <p className="mb-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center text-xs font-medium text-slate-500">
              No bank accounts added yet.
            </p>
          ) : (
            <div className="mb-6 space-y-3">
              {accounts.map(account => (
                <article
                  key={account.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-blue-200 hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-extrabold text-slate-900">
                        {account.bank_name}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {account.account_holder}
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-blue-700">
                        {account.account_number}
                      </p>
                      {account.branch_name && (
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          Branch: {account.branch_name}
                        </p>
                      )}
                      {account.instructions && (
                        <p className="mt-2 text-xs font-medium text-slate-500">
                          {account.instructions}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => setAccountActive(account)}
                      className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold transition ${
                        account.is_active
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {account.is_active ? 'Active · Disable' : 'Disabled · Enable'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <form onSubmit={addAccount} className="space-y-3.5 border-t border-slate-100 pt-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <Plus size={16} className="text-blue-600" /> Add a bank account
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                aria-label="Bank name"
                placeholder="Bank name"
                value={accountForm.bank_name}
                onChange={event => setAccountForm({ ...accountForm, bank_name: event.target.value })}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
              />
              <input
                required
                aria-label="Account holder"
                placeholder="Account holder"
                value={accountForm.account_holder}
                onChange={event => setAccountForm({ ...accountForm, account_holder: event.target.value })}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
              />
              <input
                required
                aria-label="Account number"
                placeholder="Account number"
                value={accountForm.account_number}
                onChange={event => setAccountForm({ ...accountForm, account_number: event.target.value })}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
              />
              <input
                aria-label="Branch"
                placeholder="Branch (optional)"
                value={accountForm.branch_name}
                onChange={event => setAccountForm({ ...accountForm, branch_name: event.target.value })}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
            <textarea
              aria-label="Transfer instructions"
              placeholder="Transfer instructions (optional)"
              rows={2}
              value={accountForm.instructions}
              onChange={event => setAccountForm({ ...accountForm, instructions: event.target.value })}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
            />
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 disabled:opacity-50"
            >
              <CreditCard size={15} /> Add account
            </button>
          </form>
        </div>

        {/* PAYMENT HISTORY (SHOWS ONLY NAME & STATUS UNTIL CLICKED) */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                <Receipt className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                Payment history{' '}
                <span className="ml-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-extrabold text-blue-700">
                  {payments.length}
                </span>
              </h2>
            </div>

            <label className="text-xs font-bold text-slate-700">
              Filter by status
              <select
                value={paymentStatusFilter}
                onChange={event => {
                  const value = event.target.value;
                  if (value === 'ALL' || value === 'PENDING' || value === 'APPROVED' || value === 'REJECTED') {
                    setPaymentStatusFilter(value);
                    void loadPaymentHistory(value);
                  }
                }}
                className="ml-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-bold text-slate-800 outline-none transition focus:border-blue-600 focus:bg-white"
              >
                <option value="ALL">All payments</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Verified</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </label>
          </div>

          {payments.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs font-semibold text-slate-500">
              No payments match this status.
            </p>
          ) : (
            <div className="space-y-3">
              {payments.map(payment => {
                const isExpanded = Boolean(expandedPaymentIds[payment.id]);
                const statusLabel =
                  payment.status === 'APPROVED'
                    ? 'Verified'
                    : payment.status === 'PENDING'
                      ? 'Pending'
                      : 'Rejected';

                return (
                  <article
                    key={payment.id}
                    className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                      isExpanded
                        ? 'border-blue-200 bg-white shadow-md shadow-blue-900/5'
                        : 'border-slate-200/80 bg-slate-50/60 hover:border-blue-200 hover:bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => togglePaymentDetails(payment.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-black text-white shadow-xs">
                          {(payment.student_name || 'S').charAt(0).toUpperCase()}
                        </div>
                        <span className="truncate text-sm font-extrabold tracking-tight text-slate-900">
                          {payment.student_name}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide ${
                            payment.status === 'PENDING'
                              ? 'border border-amber-200 bg-amber-50 text-amber-800'
                              : payment.status === 'APPROVED'
                                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border border-rose-200 bg-rose-50 text-rose-800'
                          }`}
                        >
                          {statusLabel}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`text-slate-400 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-blue-600' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-slate-50/40 px-4 pb-4 pt-3.5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-800">
                              {payment.amount} {payment.currency} for {payment.period_count}{' '}
                              {payment.period_unit === 'DAYS' ? 'days' : 'months'} ·{' '}
                              <span className="text-blue-700">{payment.bank_name_snapshot}</span>
                            </p>
                            <p className="text-xs font-medium text-slate-600">
                              Paid to account:{' '}
                              <span className="font-mono font-semibold text-slate-800">
                                {payment.account_number_snapshot}
                              </span>
                            </p>
                            <p className="text-xs font-medium text-slate-600">
                              Reference:{' '}
                              <span className="font-semibold text-slate-800">
                                {payment.transaction_reference}
                              </span>
                            </p>
                            <time className="inline-flex items-center gap-1 pt-0.5 text-xs font-medium text-slate-400">
                              <CalendarClock className="h-3.5 w-3.5" />
                              {new Date(payment.submitted_at).toLocaleString()}
                            </time>
                            {payment.reviewed_at && (
                              <p className="text-xs font-medium text-slate-400">
                                Reviewed {new Date(payment.reviewed_at).toLocaleString()}
                              </p>
                            )}
                            {payment.status === 'APPROVED' && payment.valid_until && (
                              <p className="pt-0.5 text-xs font-extrabold text-emerald-700">
                                Verified · access through {new Date(payment.valid_until).toLocaleString()}
                              </p>
                            )}
                            {payment.status === 'REJECTED' && payment.rejection_reason && (
                              <p className="pt-0.5 text-xs font-extrabold text-rose-700">
                                Rejection reason: {payment.rejection_reason}
                              </p>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => void viewReceipt(payment)}
                              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700"
                            >
                              <Eye size={14} /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => void downloadReceipt(payment)}
                              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700"
                            >
                              <Download size={14} /> Download
                            </button>
                          </div>
                        </div>

                        {payment.status === 'PENDING' && (
                          <>
                            <label className="mt-4 block text-xs font-bold text-slate-700">
                              Rejection reason (required to reject)
                              <textarea
                                rows={2}
                                value={rejectionReasons[payment.id] || ''}
                                onChange={event =>
                                  setRejectionReasons({
                                    ...rejectionReasons,
                                    [payment.id]: event.target.value,
                                  })
                                }
                                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm font-normal text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                              />
                            </label>
                            <div className="mt-3 flex justify-end gap-2">
                              <button
                                type="button"
                                disabled={
                                  savingPaymentId === payment.id ||
                                  !rejectionReasons[payment.id]?.trim()
                                }
                                onClick={() => reviewPayment(payment, 'REJECTED')}
                                className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                              >
                                <X size={14} /> Reject
                              </button>
                              <button
                                type="button"
                                disabled={savingPaymentId === payment.id}
                                onClick={() => reviewPayment(payment, 'APPROVED')}
                                className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <Check size={14} />
                                {savingPaymentId === payment.id ? 'Saving…' : 'Approve & activate'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* RECEIPT PREVIEW MODAL */}
      {receiptPreview && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          onClick={() => setReceiptPreview(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={`Receipt for payment ${receiptPreview.paymentId}`}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl"
            onClick={event => event.stopPropagation()}
          >
            <header className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Payment receipt · #{receiptPreview.paymentId}
              </h2>
              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                aria-label="Close receipt preview"
                className="rounded-xl bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </header>
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-slate-50 p-4">
              {receiptPreview.contentType.startsWith('image/') ? (
                <img
                  src={receiptPreview.url}
                  alt={`Receipt for payment ${receiptPreview.paymentId}`}
                  className="max-h-[78vh] max-w-full rounded-xl object-contain shadow-xs"
                />
              ) : receiptPreview.contentType === 'application/pdf' ? (
                <iframe
                  src={receiptPreview.url}
                  title={`Receipt for payment ${receiptPreview.paymentId}`}
                  className="h-[78vh] w-full rounded-xl border border-slate-200 bg-white"
                />
              ) : (
                <p className="p-8 text-sm font-medium text-slate-600">
                  This receipt format cannot be previewed in the browser. Download it to view.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}