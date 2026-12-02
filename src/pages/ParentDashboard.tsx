import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Users } from 'lucide-react';
import apiClient from '../api/client';
import GreetingCard from '../components/GreetingCard';
import Card from '../components/Card';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Pill from '../components/Pill';
import Toast from '../components/Toast';
import { useToast } from '../components/Toast';

interface Child {
  id: number;
  username: string;
  status: string;
}

interface Result {
  id: number;
  student: number;
  student_username: string;
  subject_name: string;
  ca_score: string;
  exam_score: string;
  total_score: string;
}

interface Attendance {
  id: number;
  student: number;
  student_username: string;
  date: string;
  status: string;
}

interface Invoice {
  id: number;
  student: number;
  status: string;
  adjusted_amount: string;
  amount_paid: string;
  balance: string;
}

type FeeStatus = 'Paid' | 'Partial' | 'Unpaid' | 'Overdue';

function initials(name: string) {
  const parts = name.split('_').join(' ').split(' ').filter(Boolean);
  if (parts.length === 0) return '--';
  return parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

function nameOf(value: string) {
  return value.split('_').join(' ');
}

function feeStatusFor(invoices: Invoice[]): FeeStatus {
  const order: FeeStatus[] = ['Paid', 'Partial', 'Unpaid', 'Overdue'];
  let worst: FeeStatus = 'Paid';
  let found = false;
  for (const invoice of invoices) {
    switch (invoice.status) {
      case 'paid': found = true; break;
      case 'partial': found = true; if (order.indexOf('Partial') > order.indexOf(worst)) worst = 'Partial'; break;
      case 'unpaid': found = true; if (order.indexOf('Unpaid') > order.indexOf(worst)) worst = 'Unpaid'; break;
      case 'overdue': found = true; if (order.indexOf('Overdue') > order.indexOf(worst)) worst = 'Overdue'; break;
      default: break;
    }
  }
  return found ? worst : 'Unpaid';
}

function money(value: number) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(value);
}

function ParentDashboard() {
  const [children, setChildren] = useState<Child[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast] = useToast();

  useEffect(() => {
    const loadData = async () => {
      const [childrenRes, resultsRes, attendanceRes, invoicesRes] = await Promise.allSettled([
        apiClient.get('/students/'),
        apiClient.get('/results/'),
        apiClient.get('/attendance/'),
        apiClient.get('/invoices/'),
      ]);
      if (childrenRes.status === 'fulfilled') setChildren(childrenRes.value.data);
      if (resultsRes.status === 'fulfilled') setResults(resultsRes.value.data);
      if (attendanceRes.status === 'fulfilled') setAttendance(attendanceRes.value.data);
      if (invoicesRes.status === 'fulfilled') setInvoices(invoicesRes.value.data);
      if (childrenRes.status === 'rejected' && resultsRes.status === 'rejected' && attendanceRes.status === 'rejected') {
        setError('Could not load your data.');
      }
      setLoading(false);
    };
    loadData();
  }, []);

  const invoicesByChild = useMemo(() => {
    const map = new Map<number, Invoice[]>();
    invoices.forEach((inv) => {
      const list = map.get(inv.student) || [];
      list.push(inv);
      map.set(inv.student, list);
    });
    return map;
  }, [invoices]);

  const yes = attendance.filter((a) => a.status.toLowerCase().startsWith('present')).length;
  const rate = attendance.length > 0 ? Math.round((yes / attendance.length) * 100) : null;
  const outstanding = invoices.reduce((total, inv) => total + Number(inv.balance || 0), 0);

  const [tab, setTab] = useState<'children' | 'attendance' | 'fees'>('children');

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[200px] w-full rounded-hero" />
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <GreetingCard
        note={
          children.length > 0
            ? `Following ${children.length} ${children.length === 1 ? 'child' : 'children'} at your school.`
            : 'Your linked children will appear here.'
        }
      />

      <section className="flex flex-wrap gap-4">
        <StatCard selected={tab === 'children'} onClick={() => setTab('children')} label="My children" value={children.length} note="Linked to your account" />
        <StatCard selected={tab === 'attendance'} onClick={() => setTab('attendance')} label="Attendance rate" value={rate === null ? '—' : rate} suffix={rate === null ? '' : '%'} note={`${yes} of ${attendance.length} days present`} />
        <StatCard
          selected={tab === 'fees'} onClick={() => setTab('fees')} label="Outstanding fees"
          value={money(outstanding)}
          note={invoices.length > 0 ? `${invoices.length} ${invoices.length === 1 ? 'invoice' : 'invoices'} total` : 'No invoices yet'}
        />
      </section>

      {(tab === 'children' || tab === 'fees') && (
      <Card>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted">My children</p>
        {children.length > 0 && (
          <ul className="flex flex-col gap-2.5">
            {children.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-4 rounded-panel border border-line bg-white px-3.5 py-3">
                <span className="flex items-center gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-btn bg-ink font-display text-[15px] font-bold text-white">
                    {initials(c.username)}
                  </span>
                  <span>
                    <span className="block font-semibold">{nameOf(c.username)}</span>
                    <span className="block text-[13px] capitalize text-muted">{c.status}</span>
                  </span>
                </span>
                <Pill status={feeStatusFor(invoicesByChild.get(c.id) || [])} />
              </li>
            ))}
          </ul>
        )}
        {children.length === 0 && (
          <EmptyState icon={Users} title="No children linked" hint="Ask the school to link your account to a student." />
        )}
      </Card>
      )}

      {tab === 'children' && (
      <Card>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">Results</p>
        <ul className="flex flex-col">
          {results.map((r) => (
            <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line py-3 last:border-b-0">
              <span className="font-semibold">
                {nameOf(r.student_username)} · {r.subject_name}
              </span>
              <span className="text-[13.5px] tabular-nums text-muted">
                <span className="font-semibold text-ink">Total: {r.total_score}</span>
              </span>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <EmptyState icon={ClipboardList} title="No results yet" hint="Results for your children will appear here." />
        )}
      </Card>
      )}

      {tab === 'attendance' && (
      <Card>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">Attendance</p>
        <ul className="flex flex-col">
          {attendance.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-2 border-b border-line py-3 last:border-b-0">
              <span className="text-[13.5px]">
                <span className="font-semibold capitalize">{nameOf(a.student_username)}</span>
                <span className="text-muted"> · {a.date}</span>
              </span>
              <span className="font-semibold capitalize">{a.status}</span>
            </li>
          ))}
        </ul>
        {attendance.length === 0 && (
          <EmptyState title="No attendance records yet" hint="Attendance for your children will appear here." />
        )}
      </Card>
      )}

      {error && <p className="text-sm text-red">{error}</p>}
      <Toast message={toast} />
    </div>
  );
}

export default ParentDashboard;
