import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, GraduationCap, Users } from 'lucide-react';
import apiClient from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';

type Tab = 'classes' | 'subjects' | 'students';

interface MyClass {
  id: number;
  name: string;
  student_count: number;
  subjects: { id: number; name: string; code: string }[];
}

interface MySubject {
  id: number;
  name: string;
  code: string;
  classes: { id: number; name: string }[];
}

interface MyStudent {
  id: number;
  name: string;
  status: string;
  class_id: number;
  class_name: string;
}

interface MyClassesData {
  term: { id: number; name: string } | null;
  classes: MyClass[];
  subjects: MySubject[];
  students: MyStudent[];
}

const pillClass =
  'inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold';

const labelClass = 'text-xs font-semibold uppercase tracking-[0.1em] text-muted';

function TeacherDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<MyClassesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('classes');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const response = await apiClient.get('/teaching/my-classes/');
        if (!cancelled) setData(response.data);
      } catch {
        if (!cancelled) setError('Could not load your classes. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[44px] w-56 rounded-card" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-[110px] w-full rounded-card" />
          <Skeleton className="h-[110px] w-full rounded-card" />
          <Skeleton className="h-[110px] w-full rounded-card" />
        </div>
        <Skeleton className="h-[220px] w-full rounded-card" />
      </div>
    );
  }

  if (error || !data) {
    return <p className="text-sm font-medium text-red">{error || 'Could not load your classes.'}</p>;
  }

  const cards: { key: Tab; label: string; count: number; Icon: typeof Users }[] = [
    { key: 'classes', label: 'My classes', count: data.classes.length, Icon: GraduationCap },
    { key: 'subjects', label: 'My subjects', count: data.subjects.length, Icon: BookOpen },
    { key: 'students', label: 'My students', count: data.students.length, Icon: Users },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[28px]">My teaching</h1>
          {data.term && <span className={pillClass}>{data.term.name}</span>}
        </div>
        <Button type="button" size="sm" onClick={() => navigate('/teaching')}>
          <span className="inline-flex items-center gap-2">
            <Clock size={16} strokeWidth={1.8} aria-hidden />
            Today&apos;s lessons
          </span>
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(({ key, label, count, Icon }) => {
          const selected = tab === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={selected}
              onClick={() => setTab(key)}
              className={`flex min-h-[110px] flex-col items-start justify-between rounded-card border p-4 text-left transition-colors duration-150 ${
                selected ? 'border-red bg-red text-white' : 'border-line bg-white hover:border-ink'
              }`}
            >
              <Icon size={20} strokeWidth={1.8} aria-hidden className={selected ? 'text-white' : 'text-muted'} />
              <span>
                <span className="block text-[32px] font-semibold leading-none">{count}</span>
                <span className={`mt-1 block text-[13.5px] font-semibold ${selected ? 'text-white' : 'text-muted'}`}>
                  {label}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {tab === 'classes' && (
        <Card className="flex flex-col gap-3">
          <p className={labelClass}>My classes &middot; {data.classes.length}</p>
          {data.classes.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No classes yet."
              hint="Ask your admin to add you to the timetable."
            />
          ) : (
            <ul className="flex flex-col">
              {data.classes.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-col gap-3 border-b border-line py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold capitalize">{c.name}</span>
                    <span className="block text-[13px] text-muted">
                      {c.student_count} students &middot; {c.subjects.map((s) => s.name).join(', ')}
                    </span>
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    <Button type="button" size="sm" variant="red" onClick={() => navigate(`/classes/${c.id}`)}>
                      Take attendance
                    </Button>
                    <Button type="button" size="sm" onClick={() => navigate(`/classes/${c.id}/results`)}>
                      Enter results
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'subjects' && (
        <Card className="flex flex-col gap-3">
          <p className={labelClass}>My subjects &middot; {data.subjects.length}</p>
          {data.subjects.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects yet."
              hint="Ask your admin to add you to the timetable."
            />
          ) : (
            <ul className="flex flex-col">
              {data.subjects.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-col gap-3 border-b border-line py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold capitalize">{s.name}</span>
                    <span className="block text-[13px] text-muted">
                      {s.code} &middot; {s.classes.map((c) => c.name).join(', ')}
                    </span>
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {s.classes.map((c) => (
                      <Button
                        key={c.id}
                        type="button"
                        size="sm"
                        onClick={() => navigate(`/classes/${c.id}/results`)}
                      >
                        Enter results &middot; {c.name}
                      </Button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'students' && (
        <Card className="flex flex-col gap-3">
          <p className={labelClass}>My students &middot; {data.students.length}</p>
          {data.students.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No students yet."
              hint="Students appear here once they are enrolled in your classes."
            />
          ) : (
            <ul className="flex flex-col">
              {data.students.map((s) => (
                <li key={s.id} className="border-b border-line last:border-b-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/classes/${s.class_id}`)}
                    className="flex min-h-[48px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-red"
                  >
                    <span className="min-w-0 font-semibold capitalize">{s.name}</span>
                    <span className={pillClass}>{s.class_name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}

export default TeacherDashboard;