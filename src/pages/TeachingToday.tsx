import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import apiClient from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import { inputClass, labelClass } from '../components/Controls';

interface Lesson {
  id: number;
  status: 'in_progress' | 'done';
  started_at: string;
  ended_at: string | null;
  topic: string | null;
}

interface Slot {
  entry_id: number;
  class: { id: number; name: string };
  subject: { id: number; name: string; code: string };
  start_time: string;
  end_time: string;
  lesson: Lesson | null;
}

interface OtherLesson extends Lesson {
  class: { id: number; name: string };
  subject: { id: number; name: string; code: string };
}

interface TodayData {
  date: string;
  day: string;
  term: { id: number; name: string; session: string };
  slots: Slot[];
  other_lessons: OtherLesson[];
}

function errorText(data: any, fallback: string): string {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (Array.isArray(data)) return data.map(String).join(' ');
  const parts = Object.values(data).flat().map(String);
  return parts.length ? parts.join(' ') : fallback;
}

function clock(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function duration(minutes: number) {
  const m = Math.max(0, minutes);
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r}m`;
  return `${h}h ${r}m`;
}

function minutesBetween(fromIso: string, toMs: number) {
  return Math.round((toMs - new Date(fromIso).getTime()) / 60000);
}

function TeachingToday() {
  const [data, setData] = useState<TodayData | null>(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [openNote, setOpenNote] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await apiClient.get('/teaching/today/');
        if (!cancelled) {
          setData(response.data);
          setError('');
        }
      } catch (err: any) {
        if (cancelled) return;
        if (err.response?.status === 403) {
          setError(errorText(err.response?.data?.detail, 'Only teachers can use this page.'));
        } else {
          setError(errorText(err.response?.data, 'Something went wrong. Please try again.'));
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const startLesson = async (entryId: number) => {
    setActionError('');
    setBusyId(entryId);
    try {
      await apiClient.post('/teaching/start/', { timetable_entry: entryId, topic_note: note });
      setOpenNote(null);
      setNote('');
      setReloadKey((k) => k + 1);
    } catch (err: any) {
      setActionError(errorText(err.response?.data, 'Could not start the lesson. Please try again.'));
    } finally {
      setBusyId(null);
    }
  };

  const endLesson = async (lessonId: number) => {
    setActionError('');
    setBusyId(lessonId * -1);
    try {
      await apiClient.post(`/teaching/${lessonId}/end/`);
      setReloadKey((k) => k + 1);
    } catch (err: any) {
      setActionError(errorText(err.response?.data, 'Could not end the lesson. Please try again.'));
    } finally {
      setBusyId(null);
    }
  };

  if (error) {
    return <p className="text-sm font-medium text-red">{error}</p>;
  }

  if (!data) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[44px] w-56 rounded-card" />
        <Skeleton className="h-[140px] w-full rounded-card" />
        <Skeleton className="h-[140px] w-full rounded-card" />
      </div>
    );
  }

  const lessonLine = (lesson: Lesson) => {
    if (lesson.status === 'in_progress') {
      return `In progress · started ${clock(lesson.started_at)} · ${duration(minutesBetween(lesson.started_at, now))} so far`;
    }
    const end = lesson.ended_at ? new Date(lesson.ended_at).getTime() : now;
    return `Done · ${clock(lesson.started_at)} to ${lesson.ended_at ? clock(lesson.ended_at) : ''} · ${duration(minutesBetween(lesson.started_at, end))}`;
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[28px] capitalize">Today, {data.day}</h1>
        <span className="inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold">
          {data.term.name} · {data.term.session}
        </span>
      </div>

      {actionError && (
        <p role="alert" className="text-[13px] font-medium text-red">{actionError}</p>
      )}

      {data.slots.length === 0 && data.other_lessons.length === 0 ? (
        <Card>
          <EmptyState
            icon={Clock}
            title="No lessons on your timetable today."
            hint="If this looks wrong, ask your admin to check your timetable."
          />
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.slots.map((s) => (
            <li key={s.entry_id}>
              <Card className="flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[17px] font-semibold">{s.subject.name}</p>
                    <p className="text-[13.5px] capitalize text-muted">{s.class.name}</p>
                  </div>
                  <span className="whitespace-nowrap text-[13.5px] font-semibold tabular-nums">
                    {s.start_time} – {s.end_time}
                  </span>
                </div>

                {s.lesson ? (
                  <>
                    <p className="text-[13.5px] text-muted">{lessonLine(s.lesson)}</p>
                    {s.lesson.topic && (
                      <p className="text-[13.5px]">
                        <span className="text-muted">Topic: </span>
                        {s.lesson.topic}
                      </p>
                    )}
                    {s.lesson.status === 'in_progress' && (
                      <div>
                        <Button
                          type="button"
                          variant="red"
                          loading={busyId === s.lesson.id * -1}
                          onClick={() => endLesson(s.lesson!.id)}
                        >
                          End lesson
                        </Button>
                      </div>
                    )}
                  </>
                ) : openNote === s.entry_id ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <label htmlFor={`note-${s.entry_id}`} className={labelClass}>
                        What are you teaching? (optional)
                      </label>
                      <input
                        id={`note-${s.entry_id}`}
                        type="text"
                        maxLength={200}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="e.g. Introduction to CSS selectors"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <Button
                        type="button"
                        variant="red"
                        loading={busyId === s.entry_id}
                        onClick={() => startLesson(s.entry_id)}
                      >
                        Start lesson
                      </Button>
                      <Button
                        type="button"
                        onClick={() => {
                          setOpenNote(null);
                          setNote('');
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Button
                      type="button"
                      variant="red"
                      onClick={() => {
                        setActionError('');
                        setNote('');
                        setOpenNote(s.entry_id);
                      }}
                    >
                      Start lesson
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}

      {data.other_lessons.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-[18px]">Outside the timetable</h2>
          <ul className="flex flex-col gap-3">
            {data.other_lessons.map((l) => (
              <li key={l.id}>
                <Card className="flex flex-col gap-1">
                  <p className="font-semibold">{l.subject.name}</p>
                  <p className="text-[13.5px] capitalize text-muted">{l.class.name}</p>
                  <p className="text-[13.5px] text-muted">{lessonLine(l)}</p>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default TeachingToday;