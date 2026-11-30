import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Upload,
  Sparkles,
  Building2,
  Receipt,
  CalendarClock,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

type BankAccount = {
  id: number;
  bank_name: string;
  account_holder: string;
  account_number: string;
  branch_name: string;
  instructions: string;
};

type Payment = {
  id: number;
  amount: string;
  currency: string;
  period_count: number;
  period_unit: 'DAYS' | 'MONTHS';
  bank_name_snapshot: string;
  transaction_reference: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejection_reason: string;
  submitted_at: string;
  reviewed_at: string | null;
  valid_from: string | null;
  valid_until: string | null;
};

type PaymentPortal = {
  activation_fee: string;
  currency: string;
  period_count: number;
  period_unit: 'DAYS' | 'MONTHS';
  is_activated: boolean;
  valid_until: string | null;
  bank_accounts: BankAccount[];
  payments: Payment[];
};

type PaymentStatusFilter = 'ALL' | Payment['status'];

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
  return 'Could not load payment instructions. Check your connection and try again.';
}

export default function StudentActivation() {
  const [portal, setPortal] = useState<PaymentPortal | null>(null);
  const [bankAccountId, setBankAccountId] = useState('');
  const [transactionReference, setTransactionReference] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] =
    useState<PaymentStatusFilter>('ALL');
  const [expandedPaymentIds, setExpandedPaymentIds] = useState<Record<number, boolean>>({});
  const [receipt, setReceipt] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const togglePaymentDetails = (paymentId: number) => {
    setExpandedPaymentIds(prev => ({
      ...prev,
      [paymentId]: !prev[paymentId],
    }));
  };

  const loadPortal = async () => {
    try {
      const response = await api.get('/auth/payment/portal/');
      setPortal(response.data);
      setBankAccountId(current =>
        response.data.bank_accounts.some((account: BankAccount) => account.id === Number(current))
          ? current
          : String(response.data.bank_accounts[0]?.id || '')
      );
      setError('');
      window.dispatchEvent(new Event('payment-status-updated'));
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadPortal();
  }, []);

  const submitPayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!receipt) {
      setError('Choose a receipt image or PDF to submit.');
      return;
    }
    if (receipt.size > 5 * 1024 * 1024) {
      setError('Receipt files must be 5 MB or smaller.');
      return;
    }
    if (!bankAccountId) {
      setError('Choose a bank account for your transfer.');
      return;
    }

    const formData = new FormData();
    formData.append('bank_account', bankAccountId);
    formData.append('transaction_reference', transactionReference.trim());
    formData.append('receipt', receipt);
    setIsSubmitting(true);
    try {
      await api.post('/auth/payment/submissions/', formData);
      setTransactionReference('');
      setReceipt(null);
      setMessage('Payment submitted. Your account will activate after teacher verification.');
      await loadPortal();
    } catch (requestError: any) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyAccountNumber = async (accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setMessage('Account number copied.');
    } catch {
      setError('Could not copy the account number. Select and copy it manually.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-3xl border border-slate-100 bg-white shadow-sm">
        <Loader2 className="animate-spin text-blue-600" size={28} />
      </div>
    );
  }

  if (!portal) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-semibold text-rose-700"
      >
        {error || 'Payment details are unavailable.'}
        <button onClick={() => void loadPortal()} className="ml-3 font-extrabold underline">
          Retry
        </button>
      </div>
    );
  }

  const hasPendingPayment = portal.payments.some(payment => payment.status === 'PENDING');
  const latestPayment = portal.payments[0];
  const filteredPayments = portal.payments.filter(
    payment => paymentStatusFilter === 'ALL' || payment.status === paymentStatusFilter
  );
  const periodLabel = `${portal.period_count} ${
    portal.period_unit === 'DAYS' ? 'day' : 'calendar month'
  }${portal.period_count === 1 ? '' : 's'}`;

  return (
    <div className="mx-auto max-w-4xl space-y-6 text-slate-900">
      {/* HERO BANNER */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-700 p-7 text-white shadow-xl shadow-blue-900/10 sm:p-9">
        <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative flex items-start gap-4">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
            {portal.is_activated ? <CheckCircle2 size={26} /> : <CreditCard size={26} />}
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-200">
              <Sparkles className="h-3 w-3 text-blue-200" />
              <span>Account payments</span>
            </div>
            <h1 className="mt-2.5 text-3xl font-black tracking-tight sm:text-4xl">
              {portal.is_activated ? 'Your account is active' : 'Activate your student account'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-blue-100/90">
              {portal.is_activated
                ? `Your payment is verified. Access is available until ${
                    portal.valid_until
                      ? new Date(portal.valid_until).toLocaleDateString()
                      : 'your current paid-through date'
                  }. Renew before then to avoid interruption.`
                : 'Make a bank transfer for the current payment period. Your courses and classes unlock after a teacher verifies the payment.'}
            </p>
          </div>
        </div>

        <div className="relative mt-6 inline-flex items-baseline rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-lg font-black backdrop-blur-xs">
          {portal.activation_fee} Birr
          <span className="ml-2 text-xs font-bold text-blue-200">
            ({portal.currency} / {periodLabel})
          </span>
        </div>

        {portal.is_activated && (
          <div className="relative mt-5">
            <Link
              to="/student/courses"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-xs font-extrabold text-blue-700 shadow-lg transition hover:bg-blue-50"
            >
              <span>Go to my courses</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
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

      <>
        {latestPayment?.status === 'PENDING' && (
          <section className="flex items-start gap-3.5 rounded-3xl border border-amber-200 bg-amber-50/90 p-5 text-amber-950 shadow-2xs">
            <div className="rounded-xl bg-amber-100 p-2 text-amber-800">
              <Clock3 className="shrink-0" size={20} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold">
                Payment submitted — awaiting verification
              </h2>
              <p className="mt-1 text-xs font-medium text-amber-900">
                Reference {latestPayment.transaction_reference} · Submitted{' '}
                {new Date(latestPayment.submitted_at).toLocaleString()}
              </p>
              {portal.is_activated && portal.valid_until && (
                <p className="mt-1 text-xs font-medium text-amber-800">
                  Your current access remains available until{' '}
                  {new Date(portal.valid_until).toLocaleDateString()}.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => void loadPortal()}
              className="ml-auto rounded-xl border border-amber-200 bg-white p-2 text-amber-800 transition hover:bg-amber-100"
              aria-label="Refresh payment status"
              title="Refresh payment status"
            >
              <RefreshCw size={17} />
            </button>
          </section>
        )}

        {latestPayment?.status === 'REJECTED' && (
          <section className="flex items-start gap-3.5 rounded-3xl border border-rose-200 bg-rose-50/90 p-5 text-rose-950 shadow-2xs">
            <div className="rounded-xl bg-rose-100 p-2 text-rose-700">
              <ShieldAlert className="shrink-0" size={20} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold">Payment not approved</h2>
              <p className="mt-1 text-xs font-semibold text-rose-800">
                Teacher’s reason: {latestPayment.rejection_reason}
              </p>
              <p className="mt-2 text-xs font-medium text-rose-700">
                {portal.is_activated
                  ? 'Correct the issue and submit a new renewal. Current access remains until your paid-through date.'
                  : 'Correct the issue and submit a new payment for verification.'}
              </p>
            </div>
          </section>
        )}

        {latestPayment?.status === 'APPROVED' &&
          !portal.is_activated &&
          latestPayment.valid_until && (
            <section className="rounded-3xl border border-slate-200/80 bg-white p-5 text-xs font-medium text-slate-700 shadow-2xs sm:text-sm">
              Your last paid period ended on{' '}
              <span className="font-bold text-slate-900">
                {new Date(latestPayment.valid_until).toLocaleDateString()}
              </span>
              . Submit another payment to restore course and class access.
            </section>
          )}

        {/* BANK ACCOUNTS */}
        <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-8">
          <div className="mb-5 flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-900">
                {portal.is_activated
                  ? 'Renew by bank transfer'
                  : '1. Transfer to a school account'}
              </h2>
              <p className="mt-1 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
                Use one of the accounts below and transfer exactly {portal.activation_fee} Birr for{' '}
                {periodLabel}.
              </p>
            </div>
          </div>

          {portal.bank_accounts.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs font-medium text-slate-600 sm:text-sm">
              No bank accounts are configured yet. Please check again later or contact your teacher.
            </p>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {portal.bank_accounts.map(account => (
                <article
                  key={account.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-blue-200 hover:bg-white"
                >
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
                    {account.bank_name}
                  </p>
                  <p className="mt-2 font-extrabold text-slate-900">
                    {account.account_holder}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <code className="break-all rounded-lg border border-slate-200/70 bg-white px-2.5 py-1 text-xs font-bold text-slate-800">
                      {account.account_number}
                    </code>
                    <button
                      type="button"
                      onClick={() => void copyAccountNumber(account.account_number)}
                      aria-label={`Copy ${account.bank_name} account number`}
                      className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Copy size={15} />
                    </button>
                  </div>
                  {account.branch_name && (
                    <p className="mt-2 text-xs font-medium text-slate-500">
                      Branch: {account.branch_name}
                    </p>
                  )}
                  {account.instructions && (
                    <p className="mt-2 whitespace-pre-wrap text-xs font-medium text-slate-600">
                      {account.instructions}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* SUBMIT RECEIPT */}
        {!hasPendingPayment && portal.bank_accounts.length > 0 && (
          <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-8">
            <h2 className="text-xl font-black tracking-tight text-slate-900">
              {portal.is_activated
                ? 'Submit a renewal receipt'
                : '2. Submit your payment receipt'}
            </h2>
            <p className="mb-5 mt-1 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
              Add your bank reference and a clear receipt image or PDF. Teachers verify each payment period before extending access.
            </p>
            <form onSubmit={submitPayment} className="space-y-4">
              <label className="block text-xs font-bold text-slate-700">
                Bank account used
                <select
                  required
                  value={bankAccountId}
                  onChange={event => setBankAccountId(event.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
                >
                  {portal.bank_accounts.map(account => (
                    <option key={account.id} value={account.id}>
                      {account.bank_name} — {account.account_holder}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Bank transaction/reference number
                <input
                  required
                  maxLength={100}
                  value={transactionReference}
                  onChange={event => setTransactionReference(event.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
                  placeholder="Enter the transfer reference"
                />
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Receipt file (PDF, JPG, PNG, or WebP; up to 5 MB)
                <input
                  required
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                  onChange={event => setReceipt(event.target.files?.[0] || null)}
                  className="mt-1.5 block w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-sm font-medium text-slate-700 file:mr-4 file:rounded-xl file:border-0 file:bg-blue-50 file:px-3.5 file:py-2 file:text-xs file:font-bold file:text-blue-700 hover:file:bg-blue-100"
                />
              </label>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700 disabled:opacity-50 sm:w-auto"
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin" size={17} />
                ) : (
                  <Upload size={17} />
                )}
                {isSubmitting
                  ? 'Submitting…'
                  : portal.is_activated
                    ? 'Submit renewal for review'
                    : 'Submit payment for review'}
              </button>
            </form>
          </section>
        )}

        {/* PAYMENT HISTORY (SHOWS ONLY NAME & STATUS UNTIL CLICKED) */}
        <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-slate-900">
                  Payment history
                </h2>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Review your pending, verified, and rejected payments.
                </p>
              </div>
            </div>

            <label className="text-xs font-bold text-slate-700">
              Filter by status
              <select
                value={paymentStatusFilter}
                onChange={event => {
                  const value = event.target.value;
                  if (
                    value === 'ALL' ||
                    value === 'PENDING' ||
                    value === 'APPROVED' ||
                    value === 'REJECTED'
                  ) {
                    setPaymentStatusFilter(value);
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

          {filteredPayments.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center text-xs font-medium text-slate-500 sm:text-sm">
              {portal.payments.length === 0
                ? 'You have not submitted any payments yet.'
                : 'No payments match this status.'}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredPayments.map(payment => {
                const isExpanded = Boolean(expandedPaymentIds[payment.id]);
                const statusLabel =
                  payment.status === 'APPROVED'
                    ? 'Verified'
                    : payment.status === 'PENDING'
                      ? 'Pending'
                      : 'Rejected';
                const paymentName = `${payment.amount} ${payment.currency} · ${payment.period_count} ${
                  payment.period_unit === 'DAYS' ? 'days' : 'months'
                }`;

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
                      <span className="truncate text-sm font-extrabold tracking-tight text-slate-900">
                        {paymentName}
                      </span>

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
                        <p className="text-xs font-medium text-slate-600">
                          {payment.bank_name_snapshot} · Reference{' '}
                          <span className="font-semibold text-slate-800">
                            {payment.transaction_reference}
                          </span>
                        </p>
                        <time className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400">
                          <CalendarClock className="h-3.5 w-3.5" />
                          Submitted {new Date(payment.submitted_at).toLocaleString()}
                        </time>
                        {payment.reviewed_at && (
                          <p className="text-xs text-slate-400">
                            Reviewed {new Date(payment.reviewed_at).toLocaleString()}
                          </p>
                        )}
                        {payment.status === 'REJECTED' && payment.rejection_reason && (
                          <p className="mt-2 text-xs font-bold text-rose-700 sm:text-sm">
                            Reason: {payment.rejection_reason}
                          </p>
                        )}
                        {payment.status === 'APPROVED' && payment.valid_until && (
                          <p className="mt-2 text-xs font-bold text-emerald-700 sm:text-sm">
                            Verified · access through{' '}
                            {new Date(payment.valid_until).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </>
    </div>
  );
}