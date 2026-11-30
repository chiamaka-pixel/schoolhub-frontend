import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CalendarCheck, Users } from 'lucide-react';
import apiClient from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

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
  status: AttendanceStatus;
  date: string;
}

const pillClass =
  'inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold';

const STATUS_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'excused', label: 'Excused' },
];

function statusButtonClass(selected: boolean, value: AttendanceStatus) {
  const base =
    'min-h-[44px] rounded-btn border px-1 text-[13px] font-semibold transition-colors duration-150';
  if (!selected) return `${base} border-line bg-white text-muted hover:border-ink hover:text-ink`;
  if (value === 'absent') return `${base} border-red bg-red text-white`;
  return `${base} border-ink bg-ink text-white`;
}

function todayText() {
  // Local date as YYYY-MM-DD
  return new Date().toLocaleDateString('en-CA');
}

function errorText(data: any): string {
  if (!data) return 'Could not save attendance. Please try again.';
  if (typeof data === 'string') return data;
  const parts = Object.values(data).flat().map(String);
  return parts.length ? parts.join(' ') : 'Could not save attendance. Please try again.';
}

function ClassDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<ClassOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [date, setDate] = useState(todayText());
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [draft, setDraft] = useState<Record<number, AttendanceStatus>>({});
  const [attLoading, setAttLoading] = useState(false);
  const [attError, setAttError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Everyone starts as present. Only the exceptions need a tap.
  const statusOf = (studentId: number): AttendanceStatus => draft[studentId] ?? 'present';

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
        if (cancelled) return;
        const list: AttendanceRecord[] = response.data;
        setRecords(list);
        const next: Record<number, AttendanceStatus> = {};
        list.forEach((r) => {
          next[r.student] = r.status;
        });
        setDraft(next);
      } catch {
        if (!cancelled) {
          setRecords([]);
          setDraft({});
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
  }, [id, date, reloadKey]);

  const handleDateChange = (value: string) => {
    setSaveMessage('');
    setDate(value);
  };

  const setStatus = (studentId: number, status: AttendanceStatus) => {
    setSaveMessage('');
    setDraft((d) => ({ ...d, [studentId]: status }));
  };

  const markAllPresent = () => {
    if (!data) return;
    setSaveMessage('');
    const next: Record<number, AttendanceStatus> = {};
    data.students.forEach((s) => {
      next[s.id] = 'present';
    });
    setDraft(next);
  };

  const handleSave = async () => {
    if (!data) return;
    setAttError('');
    setSaveMessage('');

    const payload = data.students.map((s) => ({ student: s.id, status: statusOf(s.id) }));
    if (payload.length === 0) return;

    setSaving(true);
    try {
      await apiClient.post(`/classes/${id}/attendance/`, { date, records: payload });
      setSaveMessage('Attendance saved.');
      setReloadKey((k) => k + 1);
    } catch (err: any) {
      setAttError(errorText(err.response?.data));
    } finally {
      setSaving(false);
    }
  };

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

  const savedStatus: Record<number, AttendanceStatus> = {};
  records.forEach((r) => {
    savedStatus[r.student] = r.status;
  });

  const counts = { present: 0, absent: 0, late: 0, excused: 0 };
  data.students.forEach((s) => {
    counts[statusOf(s.id)] += 1;
  });
  const savedCount = data.students.filter((s) => savedStatus[s.id] !== undefined).length;
  const hasChanges = data.students.some((s) => savedStatus[s.id] !== statusOf(s.id));

  const tagFor = (studentId: number) => {
    const saved = savedStatus[studentId];
    if (saved === undefined) {
      return (
        <span className="inline-block whitespace-nowrap rounded-full border border-line bg-white px-2 py-[2px] text-[11.5px] font-semibold text-muted">
          Not saved
        </span>
      );
    }
    if (saved === statusOf(studentId)) {
      return <span className="inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2 py-[2px] text-[11.5px] font-semibold">Saved</span>;
    }
    return (
      <span className="inline-block whitespace-nowrap rounded-full border border-red bg-white px-2 py-[2px] text-[11.5px] font-semibold text-red">
        Changed
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        {backButton}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[28px] capitalize">{data.name}</h1>
          {data.term ? (
            <span className={pillClass}>
              {data.term.name} &middot; {data.term.session}
            </span>
          ) : (
            <span className={pillClass}>No active term</span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button type="button" size="sm" onClick={() => navigate(`/classes/${data.id}/results`)}>
          Enter results
        </Button>
        <Button type="button" size="sm" onClick={() => navigate(`/classes/${data.id}/report-cards`)}>
          Report cards
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Students &middot; {data.students.length}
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
            Subjects &middot; {data.subjects.length}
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

      <Card className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
          Recorded for {date} &middot; {savedCount} of {data.students.length}
        </p>
        {savedCount === 0 ? (
          <p className="text-[13.5px] text-muted">Nothing has been recorded for this date yet.</p>
        ) : (
          <ul className="flex flex-col">
            {data.students.map((s) => (
              <li
                key={s.id}
                className="flex min-h-[44px] items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0"
              >
                <span className="min-w-0 font-semibold capitalize">{s.name}</span>
                {savedStatus[s.id] ? (
                  <span
                    className={
                      savedStatus[s.id] === 'present'
                        ? `${pillClass} capitalize`
                        : 'inline-block whitespace-nowrap rounded-full bg-red px-2.5 py-[3px] text-[12.5px] font-semibold capitalize text-white'
                    }
                  >
                    {savedStatus[s.id]}
                  </span>
                ) : (
                  <span className="inline-block whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-[3px] text-[12.5px] font-semibold text-muted">
                    Not recorded
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Attendance</p>
            <p className="mt-1 text-[13.5px] text-muted">
              Present {counts.present} &middot; Absent {counts.absent} &middot; Late {counts.late} &middot; Excused {counts.excused}
            </p>
            <p className="text-[12.5px] text-muted">
              {savedCount} of {data.students.length} saved for this date
              {hasChanges ? ' - you have unsaved changes' : ''}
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
              onChange={(e) => handleDateChange(e.target.value)}
              className="min-h-[44px] rounded-btn border border-line bg-white px-3.5 text-[15px] transition-colors hover:border-[#c9c4be] focus:border-red"
            />
          </div>
        </div>

        {attError && (
          <p role="alert" className="text-[13px] font-medium text-red">
            {attError}
          </p>
        )}
        {saveMessage && (
          <p role="status" className="text-[13px] font-medium text-ink">
            {saveMessage}
          </p>
        )}

        {data.students.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No students to show."
            hint="Attendance appears here once students are enrolled."
          />
        ) : attLoading ? (
          <Skeleton className="h-[160px] w-full rounded-card" />
        ) : (
          <>
            <p className="text-[13px] text-muted">
              Everyone starts as Present. Tap only the students who are absent, late or excused, then save.
            </p>

            <div className="flex flex-wrap gap-2.5">
              <Button type="button" size="sm" onClick={markAllPresent}>
                Mark all present
              </Button>
            </div>

            <ul className="flex flex-col">
              {data.students.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-col gap-2 border-b border-line py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="font-semibold capitalize">{s.name}</span>
                    {tagFor(s.id)}
                  </span>
                  <div
                    role="group"
                    aria-label={`Attendance for ${s.name}`}
                    className="grid grid-cols-4 gap-1.5 sm:w-[340px]"
                  >
                    {STATUS_OPTIONS.map((opt) => {
                      const selected = statusOf(s.id) === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setStatus(s.id, opt.value)}
                          className={statusButtonClass(selected, opt.value)}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2.5">
              <Button type="button" variant="red" loading={saving} disabled={!hasChanges} onClick={handleSave}>
                {saving ? 'Saving...' : hasChanges ? 'Save attendance' : 'Attendance saved'}
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default ClassDetail;