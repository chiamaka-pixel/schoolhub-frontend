import { useEffect, useMemo, useState } from 'react';
import { Receipt, Search } from 'lucide-react';
import apiClient from '../api/client';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';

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

function classAndTerm(invoice: Invoice) {
  // "Name - Class (Term - Session)" -> "Class (Term - Session)"
  return invoice.enrollment_str.split(' - ').slice(1).join(' - ');
}

function Fees() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const response = await apiClient.get('/invoices/');
        const list = Array.isArray(response.data) ? response.data : response.data.results ?? [];
        if (!cancelled) setInvoices(list);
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
  }, []);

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

                  <div className="flex flex-col gap-3 border-t border-line p-4">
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