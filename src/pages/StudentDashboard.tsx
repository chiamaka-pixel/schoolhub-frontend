import { useEffect, useState } from 'react';
import { ClipboardList, Search } from 'lucide-react';
import apiClient from '../api/client';
import GreetingCard from '../components/GreetingCard';
import Card from '../components/Card';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Toast from '../components/Toast';
import { useToast } from '../components/Toast';

interface Result {
  id: number;
  subject: number;
  subject_name: string;
  term: number;
  ca_score: string;
  exam_score: string;
  total_score: string;
}

interface Attendance {
  id: number;
  class_assigned: number;
  date: string;
  status: string;
}

const statusColors: Record<string, { bg: string; text: string }> = {
  present: { bg: '#e1f0e6', text: '#17603a' },
  present_ready: { bg: '#e1f0e6', text: '#17603a' },
  absent: { bg: '#fbe8ea', text: '#a30f20' },
  late: { bg: '#fbefd5', text: '#7a4b00' },
  excused: { bg: '#fbefd5', text: '#7a4b00' },
};

function StatusPill({ status }: { status: string }) {
  const key = status.toLowerCase();
  const s = statusColors[key] || { bg: '#e9e5df', text: '#3a3733' };
  return (
    <span
      className="inline-block whitespace-nowrap capitalize rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold"
      style={{ backgroundColor: s.bg, color: s.text }}
    >
      {key.replace('_', ' ')}
    </span>
  );
}

function StudentDashboard() {
  const [results, setResults] = useState<Result[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast] = useToast();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [resultsRes, attendanceRes] = await Promise.all([
          apiClient.get('/results/'),
          apiClient.get('/attendance/'),
        ]);
        setResults(resultsRes.data);
        setAttendance(attendanceRes.data);
      } catch {
        setError('Could not load your data.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const presentCount = attendance.filter((a) => a.status.toLowerCase().startsWith('present')).length;
  const attendanceRate = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : null;
  const bestSubject = results.length > 0
    ? results.reduce((best, r) => (Number(r.total_score) > Number(best.total_score) ? r : best))
    : null;

  const [tab, setTab] = useState<'results' | 'rate' | 'days'>('results');

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[200px] w-full rounded-hero" />
        <div className="flex flex-wrap gap-4">
          <Skeleton className="h-[132px] min-w-[200px] flex-1 rounded-card" />
          <Skeleton className="h-[132px] min-w-[200px] flex-1 rounded-card" />
          <Skeleton className="h-[132px] min-w-[200px] flex-1 rounded-card" />
        </div>
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    );
  }

  if (error && results.length === 0 && attendance.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="Data is unavailable right now"
        hint={error}
        action={(
          <button
            type="button"
            onClick={() => { setError(''); window.location.reload(); }}
            className="min-h-[44px] rounded-btn bg-ink px-5 font-semibold text-white transition-colors duration-150 hover:bg-[#2a2a30]"
          >
            Try again
          </button>
        )}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <GreetingCard
        note={
          bestSubject
            ? `Your best subject so far: ${bestSubject.subject_name}`
            : 'Your results and attendance will show up here.'
        }
      />

      <section className="flex flex-wrap gap-4">
        <StatCard selected={tab === 'results'} onClick={() => setTab('results')} label="Subjects graded" value={results.length} note={bestSubject ? `Best score: ${bestSubject.total_score}` : 'No results yet'} />
        <StatCard selected={tab === 'rate'} onClick={() => setTab('rate')} label="Attendance rate" value={attendanceRate === null ? '—' : attendanceRate} suffix={attendanceRate === null ? '' : '%'} note={`${presentCount} of ${attendance.length} days present`} />
        <StatCard selected={tab === 'days'} onClick={() => setTab('days')} label="Days recorded" value={attendance.length} note="Your attendance history" />
      </section>

      {tab === 'results' && (
      <Card>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">My results</p>
        <ul className="flex flex-col">
          {results.map((r) => (
            <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line py-3 last:border-b-0">
              <span className="font-semibold">{r.subject_name}</span>
              <span className="text-[13.5px] tabular-nums text-muted">
                CA: {r.ca_score} · Exam: {r.exam_score} ·{' '}
                <span className="font-semibold text-ink">Total: {r.total_score}</span>
              </span>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <EmptyState icon={ClipboardList} title="No results yet" hint="Your results will appear here once teachers record them." />
        )}
      </Card>
      )}

      {tab === 'days' && (
      <Card>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">My attendance</p>
        <ul className="flex flex-col">
          {attendance.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-2 border-b border-line py-3 last:border-b-0">
              <span className="text-[13.5px] tabular-nums text-muted">{a.date}</span>
              <StatusPill status={a.status} />
            </li>
          ))}
        </ul>
        {attendance.length === 0 && (
          <EmptyState title="No attendance records yet" hint="Your attendance will appear here once teachers mark it." />
        )}
      </Card>
      )}

      {tab === 'rate' && (
        <Card>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">Attendance summary</p>
          <ul className="flex flex-col">
            {(['present', 'absent', 'late', 'excused'] as const).map((s) => (
              <li key={s} className="flex items-center justify-between gap-2 border-b border-line py-3 last:border-b-0">
                <span className="font-semibold capitalize">{s}</span>
                <span className="tabular-nums text-muted">{attendance.filter((a) => String(a.status) === s).length} days</span>
              </li>
            ))}
          </ul>
          {attendance.length === 0 && (
            <EmptyState title="No attendance records yet" hint="Your attendance will appear here once teachers mark it." />
          )}
        </Card>
      )}
      {error && <p className="text-sm text-red">{error}</p>}
      <Toast message={toast} />
    </div>
  );
}

export default StudentDashboard;
