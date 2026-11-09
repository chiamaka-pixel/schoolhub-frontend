import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CalendarCheck, Users } from 'lucide-react';
import apiClient from '../api/client';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';

interface ClassOverview {
  id: number;
  name: string;
  term: { id: number; name: string; session: string } | null;
  students: { id: number; name: string; status: string }[];
  subjects: { id: number; name: string; code: string; teachers: string[] }[];
}

interface AttendanceRecord {
  id: number;
  student: number;
  status: 'present' | 'absent' | 'late' | 'excused';
  date: string;
}

const pillClass =
  'inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold';

const attendanceStyles: Record<string, string> = {
  present: 'inline-block whitespace-nowrap rounded-full bg-ink px-2.5 py-[3px] text-[12.5px] font-semibold text-white',
  absent: 'inline-block whitespace-nowrap rounded-full bg-red px-2.5 py-[3px] text-[12.5px] font-semibold text-white',
  late: 'inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold',
  excused:
    'inline-block whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-[3px] text-[12.5px] font-semibold',
  none: 'inline-block whitespace-nowrap rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold text-muted',
};

const attendanceLabels: Record<string, string> = {
  present: 'Present',
  absent: 'Absent',
  late: 'Late',
  excused: 'Excused',
  none: 'Not marked',
};

function todayText() {
  // Local date as YYYY-MM-DD
  return new Date().toLocaleDateString('en-CA');
}

function ClassDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<ClassOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [date, setDate] = useState(todayText());
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [attLoading, setAttLoading] = useState(false);
  const [attError, setAttError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const response = await apiClient.get(`/classes/${id}/overview/`);
        if (!cancelled) setData(response.data);
      } catch (err: any) {
        if (cancelled) return;
        const status = err.response?.status;
        if (status === 403) setError("You don't have access to this class.");
        else if (status === 404) setError('Class not found.');
        else setError('Something went wrong. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!date) return;
    let cancelled = false;

    async function loadAttendance() {
      setAttLoading(true);
      setAttError('');
      try {
        const response = await apiClient.get('/attendance/', {
          params: { class_assigned: id, date },
        });
        if (!cancelled) setRecords(response.data);
      } catch {
        if (!cancelled) {
          setRecords([]);
          setAttError('Could not load attendance. Please try again.');
        }
      } finally {
        if (!cancelled) setAttLoading(false);
      }
    }

    loadAttendance();
    return () => {
      cancelled = true;
    };
  }, [id, date]);

  const backButton = (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="inline-flex min-h-[44px] items-center gap-2 text-[13.5px] font-semibold text-muted transition-colors hover:text-red"
    >
      <ArrowLeft size={16} strokeWidth={1.8} aria-hidden />
      Back
    </button>
  );

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[44px] w-48 rounded-card" />
        <Skeleton className="h-[90px] w-full rounded-card" />
        <Skeleton className="h-[260px] w-full rounded-card" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col gap-3">
        {backButton}
        <p className="text-sm font-medium text-red">{error || 'Class not found.'}</p>
      </div>
    );
  }

  const statusByStudent = new Map<number, string>();
  records.forEach((r) => statusByStudent.set(r.student, r.status));

  const counts = { present: 0, absent: 0, late: 0, excused: 0 };
  data.students.forEach((s) => {
    const st = statusByStudent.get(s.id);
    if (st && st in counts) counts[st as keyof typeof counts] += 1;
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        {backButton}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[28px] capitalize">{data.name}</h1>
          {data.term ? (
            <span className={pillClass}>
              {data.term.name} · {data.term.session}
            </span>
          ) : (
            <span className={pillClass}>No active term</span>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Students · {data.students.length}
          </p>
          {data.students.length === 0 ? (
            <EmptyState
              icon={Users}
              title={data.term ? 'No students enrolled this term.' : 'No active term.'}
              hint={data.term ? 'Enrol students into this class to see them here.' : 'Ask your admin to set one.'}
            />
          ) : (
            <ul className="flex flex-col">
              {data.students.map((s) => (
                <li
                  key={s.id}
                  className="flex min-h-[44px] items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0"
                >
                  <span className="min-w-0 font-semibold capitalize">{s.name}</span>
                  <span className={`${pillClass} capitalize`}>{s.status}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Subjects · {data.subjects.length}
          </p>
          {data.subjects.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects yet."
              hint="Add timetable entries for this class."
            />
          ) : (
            <ul className="flex flex-col">
              {data.subjects.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2.5 last:border-b-0"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold capitalize">{s.name}</span>
                    <span className="block text-[13px] text-muted">
                      {s.teachers.length > 0 ? s.teachers.join(', ') : 'No teacher assigned'}
                    </span>
                  </span>
                  <span className={pillClass}>{s.code}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Attendance</p>
            <p className="mt-1 text-[13.5px] text-muted">
              Present {counts.present} · Absent {counts.absent} · Late {counts.late} · Excused {counts.excused}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="att-date" className="text-[13px] font-medium">
              Date
            </label>
            <input
              id="att-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[44px] rounded-btn border border-line bg-white px-3.5 text-[15px] transition-colors hover:border-[#c9c4be] focus:border-red"
            />
          </div>
        </div>

        {attError && <p className="text-[13px] font-medium text-red">{attError}</p>}

        {data.students.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No students to show."
            hint="Attendance appears here once students are enrolled."
          />
        ) : attLoading ? (
          <Skeleton className="h-[160px] w-full rounded-card" />
        ) : (
          <ul className="flex flex-col">
            {data.students.map((s) => {
              const st = statusByStudent.get(s.id) ?? 'none';
              return (
                <li
                  key={s.id}
                  className="flex min-h-[44px] items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0"
                >
                  <span className="min-w-0 font-semibold capitalize">{s.name}</span>
                  <span className={attendanceStyles[st]}>{attendanceLabels[st]}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

export default ClassDetail;