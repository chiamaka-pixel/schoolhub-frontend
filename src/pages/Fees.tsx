import { useEffect, useMemo, useState } from 'react';
import { Receipt, Search } from 'lucide-react';
import apiClient from '../api/client';
import useCurrentUser from '../hooks/useCurrentUser';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import GenerateInvoices from '../components/GenerateInvoices';
import { inputClass, labelClass } from '../components/Controls';

interface LineItem {
  id: number;
  fee_type_name: string;
  class_name: string;
  amount: string;
  discount_amount: string;
  net_amount: string;
}

interface Invoice {
  id: number;
  student_name: string;
  enrollment_str: string;
  enrollment: number;
  is_overdue: boolean;
  status: string;
  original_amount: string;
  discount_amount: string;
  adjusted_amount: string;
  amount_paid: string;
  balance: string;
  due_date: string | null;
  line_items: LineItem[];
}

interface Payment {
  id: number;
  invoice: number;
  amount: string;
  payment_method: string;
  reference: string;
  receipt_number: string;
  paid_at: string;
  status: 'completed' | 'voided';
  void_reason: string;
}

type Filter = 'all' | 'unpaid' | 'partial' | 'paid' | 'overdue';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'partial', label: 'Part-paid' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
];

const STATUS_LABELS: Record<string, string> = {
  unpaid: 'Unpaid',
  partial: 'Part-paid',
  paid: 'Paid',
  overdue: 'Overdue',
};

const STATUS_STYLES: Record<string, string> = {
  paid: 'bg-ink text-white',
  partial: 'bg-[#e9e5df] text-tx',
  unpaid: 'border border-line bg-white text-tx',
  overdue: 'bg-red text-white',
};

const METHOD_OPTIONS = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank transfer' },
  { value: 'pos', label: 'POS / Card' },
];

const METHOD_LABELS: Record<string, string> = {
  cash: 'Cash',
  bank_transfer: 'Bank transfer',
  pos: 'POS / Card',
};

const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function money(value: string | number) {
  return naira.format(Number(value) || 0);
}

function displayStatus(invoice: Invoice) {
  return invoice.is_overdue ? 'overdue' : invoice.status;
}

function formatDate(value: string | null) {
  if (!value) return 'No due date';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function classAndTerm(invoice: Invoice) {
  // "Name - Class (Term - Session)" -> "Class (Term - Session)"
  return invoice.enrollment_str.split(' - ').slice(1).join(' - ');
}

function todayText() {
  return new Date().toLocaleDateString('en-CA');
}

function errorText(data: any, fallback: string): string {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (Array.isArray(data)) return data.map(String).join(' ');
  const parts = Object.values(data).flat().map(String);
  return parts.length ? parts.join(' ') : fallback;
}

function PaymentForm({ invoice, onSaved }: { invoice: Invoice; onSaved: (updated: Invoice) => void }) {
  const [amount, setAmount] = useState(String(Number(invoice.balance)));
  const [method, setMethod] = useState('cash');
  const [date, setDate] = useState(todayText());
  const [reference, setReference] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // When the balance changes (after a payment or a void), suggest the new balance
  useEffect(() => {
    setAmount(String(Number(invoice.balance)));
  }, [invoice.balance]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const value = Number(amount);
    if (!value || value <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    if (value > Number(invoice.balance)) {
      setError(`The amount cannot be more than the balance (${money(invoice.balance)}).`);
      return;
    }

    // Today = right now; another date = midday on that date
    const paidAt = date === todayText() ? new Date().toISOString() : new Date(`${date}T12:00:00`).toISOString();

    setSaving(true);
    try {
      const response = await apiClient.post('/payments/', {
        invoice: invoice.id,
        amount: value.toFixed(2),
        payment_method: method,
        reference: reference.trim(),
        paid_at: paidAt,
      });
      setMessage(`Payment recorded. Receipt ${response.data.receipt_number}.`);
      setReference('');
      onSaved(response.data.invoice as Invoice);
    } catch (err: any) {
      setError(errorText(err.response?.data, 'Could not record the payment. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Record a payment</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`pay-amount-${invoice.id}`} className={labelClass}>Amount (₦)</label>
          <input
            id={`pay-amount-${invoice.id}`}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`pay-method-${invoice.id}`} className={labelClass}>Paid by</label>
          <select
            id={`pay-method-${invoice.id}`}
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className={inputClass}
          >
            {METHOD_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`pay-date-${invoice.id}`} className={labelClass}>Date paid</label>
          <input
            id={`pay-date-${invoice.id}`}
            type="date"
            max={todayText()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`pay-ref-${invoice.id}`} className={labelClass}>Reference (optional)</label>
          <input
            id={`pay-ref-${invoice.id}`}
            type="text"
            maxLength={100}
            placeholder="Transfer reference or slip number"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {error && <p role="alert" className="text-[13px] font-medium text-red">{error}</p>}
      {message && <p role="status" className="text-[13px] font-medium text-ink">{message}</p>}

      <div className="flex gap-2.5">
        <Button type="submit" variant="red" size="sm" loading={saving}>
          {saving ? 'Saving...' : 'Record payment'}
        </Button>
      </div>
    </form>
  );
}

function PaymentRow({
  payment,
  canVoid,
  onVoided,
}: {
  payment: Payment;
  canVoid: boolean;
  onVoided: (updated: Invoice) => void;
}) {
  const [voiding, setVoiding] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isVoided = payment.status === 'voided';

  const confirmVoid = async () => {
    setError('');
    if (!reason.trim()) {
      setError('Enter a reason for voiding this payment.');
      return;
    }
    setSaving(true);
    try {
      const response = await apiClient.post(`/payments/${payment.id}/void/`, { void_reason: reason.trim() });
      setVoiding(false);
      setReason('');
      onVoided(response.data.invoice as Invoice);
    } catch (err: any) {
      setError(errorText(err.response?.data, 'Could not void the payment. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="flex flex-col gap-2 border-b border-line py-2.5 text-[13.5px] last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={isVoided ? 'text-muted line-through' : ''}>
          <span className="font-semibold">{payment.receipt_number}</span>
          <span className="text-muted">
            {' '}· {METHOD_LABELS[payment.payment_method] ?? payment.payment_method} · {formatDateTime(payment.paid_at)}
            {payment.reference ? ` · ${payment.reference}` : ''}
          </span>
        </span>
        <span className="flex items-center gap-2.5">
          <span className={`font-semibold tabular-nums ${isVoided ? 'text-muted line-through' : ''}`}>
            {money(payment.amount)}
          </span>
          {isVoided ? (
            <span className="inline-block rounded-full border border-line bg-white px-2.5 py-[3px] text-[12.5px] font-semibold text-muted">
              Voided
            </span>
          ) : (
            canVoid &&
            !voiding && (
              <button
                type="button"
                onClick={() => setVoiding(true)}
                className="min-h-[36px] rounded-btn border border-line px-3 text-[13px] font-semibold text-muted transition-colors hover:border-red hover:text-red"
              >
                Void
              </button>
            )
          )}
        </span>
      </div>

      {isVoided && payment.void_reason && (
        <p className="text-[12.5px] text-muted">Reason: {payment.void_reason}</p>
      )}

      {voiding && (
        <div className="flex flex-col gap-2 rounded-panel bg-[#faf8f5] p-3">
          <label htmlFor={`void-reason-${payment.id}`} className={labelClass}>
            Why is this payment being voided?
          </label>
          <input
            id={`void-reason-${payment.id}`}
            type="text"
            maxLength={200}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={inputClass}
          />
          {error && <p role="alert" className="text-[13px] font-medium text-red">{error}</p>}
          <div className="flex gap-2.5">
            <Button type="button" size="sm" variant="red" loading={saving} onClick={confirmVoid}>
              Confirm void
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setVoiding(false);
                setReason('');
                setError('');
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

function Fees() {
  const { user } = useCurrentUser();
  const canRecord = user?.role === 'school_admin';

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [invoiceResponse, paymentResponse] = await Promise.all([
          apiClient.get('/invoices/'),
          apiClient.get('/payments/').catch(() => ({ data: [] })),
        ]);
        if (cancelled) return;
        const invoiceList = Array.isArray(invoiceResponse.data)
          ? invoiceResponse.data
          : invoiceResponse.data.results ?? [];
        const paymentList = Array.isArray(paymentResponse.data)
          ? paymentResponse.data
          : paymentResponse.data.results ?? [];
        setInvoices(invoiceList);
        setPayments(paymentList);
        setError('');
      } catch (err: any) {
        if (cancelled) return;
        if (err.response?.status === 403) setError("You don't have access to fees.");
        else setError('Could not load invoices. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleInvoiceChanged = (updated: Invoice) => {
    // Show the new balance and status straight away, then reload payments and totals
    setInvoices((list) => list.map((inv) => (inv.id === updated.id ? updated : inv)));
    setReloadKey((k) => k + 1);
  };

  const paymentsByInvoice = useMemo(() => {
    const map = new Map<number, Payment[]>();
    payments.forEach((p) => {
      const list = map.get(p.invoice) ?? [];
      list.push(p);
      map.set(p.invoice, list);
    });
    return map;
  }, [payments]);

  const totals = useMemo(() => {
    let billed = 0;
    let collected = 0;
    let outstanding = 0;
    let overdue = 0;
    invoices.forEach((inv) => {
      billed += Number(inv.adjusted_amount) || 0;
      collected += Number(inv.amount_paid) || 0;
      outstanding += Number(inv.balance) || 0;
      if (inv.is_overdue) overdue += 1;
    });
    return { billed, collected, outstanding, overdue };
  }, [invoices]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (filter !== 'all' && displayStatus(inv) !== filter) return false;
      if (q && !inv.student_name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [invoices, filter, query]);

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Skeleton className="h-[96px] w-full rounded-card" />
          <Skeleton className="h-[96px] w-full rounded-card" />
          <Skeleton className="h-[96px] w-full rounded-card" />
          <Skeleton className="h-[96px] w-full rounded-card" />
        </div>
        <Skeleton className="h-[260px] w-full rounded-card" />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm font-medium text-red">{error}</p>;
  }

  const summaryCards = [
    { label: 'Billed', value: money(totals.billed), note: `${invoices.length} invoices` },
    { label: 'Collected', value: money(totals.collected), note: 'Payments received' },
    { label: 'Outstanding', value: money(totals.outstanding), note: 'Still to be paid' },
    { label: 'Overdue', value: String(totals.overdue), note: 'Past the due date' },
  ];

  return (
    <div className="flex flex-col gap-5">
      <GenerateInvoices invoices={invoices} onDone={() => setReloadKey((k) => k + 1)} />
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.label} className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{card.label}</p>
            <p className="break-words font-display text-[22px] font-bold leading-tight">{card.value}</p>
            <p className="text-[12.5px] text-muted">{card.note}</p>
          </Card>
        ))}
      </section>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Filter invoices" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const selected = filter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(f.value)}
                  className={`min-h-[40px] rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors duration-150 ${
                    selected
                      ? 'border-ink bg-ink text-white'
                      : 'border-line bg-white text-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={18}
              strokeWidth={1.8}
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              placeholder="Search by student"
              aria-label="Search invoices by student"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-[44px] w-full rounded-btn border border-line bg-white pl-[42px] pr-3.5 transition-colors hover:border-[#c9c4be] focus:border-red"
            />
          </div>
        </div>

        {invoices.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No invoices yet."
            hint="Generate invoices for enrolled students to see them here."
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No invoices match."
            hint="Try a different filter or search."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {visible.map((inv) => {
              const status = displayStatus(inv);
              const invoicePayments = paymentsByInvoice.get(inv.id) ?? [];
              return (
                <details key={inv.id} className="rounded-panel border border-line bg-white">
                  <summary className="flex cursor-pointer list-none flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="min-w-0">
                      <span className="block font-semibold capitalize">{inv.student_name}</span>
                      <span className="block text-[13px] text-muted">{classAndTerm(inv)}</span>
                    </span>
                    <span className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px]">
                      <span>
                        <span className="block text-[12px] text-muted">Balance</span>
                        <span className="block font-semibold tabular-nums">{money(inv.balance)}</span>
                      </span>
                      <span>
                        <span className="block text-[12px] text-muted">Due</span>
                        <span className="block font-semibold">{formatDate(inv.due_date)}</span>
                      </span>
                      <span
                        className={`inline-block whitespace-nowrap rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold ${
                          STATUS_STYLES[status] ?? STATUS_STYLES.unpaid
                        }`}
                      >
                        {STATUS_LABELS[status] ?? status}
                      </span>
                    </span>
                  </summary>

                  <div className="flex flex-col gap-4 border-t border-line p-4">
                    <ul className="flex flex-col">
                      {inv.line_items.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 text-[13.5px] last:border-b-0"
                        >
                          <span className="font-semibold">{item.fee_type_name}</span>
                          <span className="tabular-nums text-muted">
                            {money(item.amount)}
                            {Number(item.discount_amount) > 0 && ` − ${money(item.discount_amount)} discount`}
                            {' = '}
                            <span className="font-semibold text-tx">{money(item.net_amount)}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-[13px] text-muted">
                      Total {money(inv.adjusted_amount)} · Paid {money(inv.amount_paid)} · Balance {money(inv.balance)}
                    </p>

                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                        Payments · {invoicePayments.length}
                      </p>
                      {invoicePayments.length === 0 ? (
                        <p className="text-[13.5px] text-muted">No payments recorded yet.</p>
                      ) : (
                        <ul className="flex flex-col">
                          {invoicePayments.map((p) => (
                            <PaymentRow
                              key={p.id}
                              payment={p}
                              canVoid={canRecord}
                              onVoided={handleInvoiceChanged}
                            />
                          ))}
                        </ul>
                      )}
                    </div>

                    {canRecord && Number(inv.balance) > 0 && (
                      <PaymentForm invoice={inv} onSaved={handleInvoiceChanged} />
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

export default Fees;