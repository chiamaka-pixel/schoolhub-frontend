import { useEffect, useMemo, useState } from 'react';
import apiClient from '../api/client';
import useCurrentUser from '../hooks/useCurrentUser';
import Card from './Card';
import Button from './Button';
import { inputClass, labelClass } from './Controls';

interface ClassItem {
  id: number;
  name: string;
}
interface TermItem {
  id: number;
  name: string;
  is_active: boolean;
}
interface EnrollmentItem {
  id: number;
  student: number;
  class_assigned: number;
  term: number;
}
interface StudentItem {
  id: number;
  username: string;
}

function asList(data: any) {
  return Array.isArray(data) ? data : data?.results ?? [];
}

function errorText(data: any, fallback: string): string {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (Array.isArray(data)) return data.map(String).join(' ');
  const parts = Object.values(data).flat().map(String);
  return parts.length ? parts.join(' ') : fallback;
}

function GenerateInvoices({
  invoices,
  onDone,
}: {
  invoices: { enrollment: number }[];
  onDone: () => void;
}) {
  const { user } = useCurrentUser();

  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [terms, setTerms] = useState<TermItem[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [classId, setClassId] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ created: number; skipped: number; failures: string[] } | null>(null);

  useEffect(() => {
    if (!open || loaded) return;
    let cancelled = false;

    async function load() {
      setLoadError('');
      try {
        const [c, t, e, s] = await Promise.all([
          apiClient.get('/classes/'),
          apiClient.get('/terms/'),
          apiClient.get('/enrollments/'),
          apiClient.get('/students/'),
        ]);
        if (cancelled) return;
        setClasses(asList(c.data));
        setTerms(asList(t.data));
        setEnrollments(asList(e.data));
        setStudents(asList(s.data));
        setLoaded(true);
      } catch {
        if (!cancelled) setLoadError('Could not load classes and students. Please try again.');
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [open, loaded]);

  const activeTerm = terms.find((t) => t.is_active);

  const studentName = useMemo(() => {
    const map = new Map<number, string>();
    students.forEach((s) => map.set(s.id, s.username));
    return (id: number) => map.get(id) ?? `Student ${id}`;
  }, [students]);

  const invoicedEnrollmentIds = useMemo(() => new Set(invoices.map((i) => i.enrollment)), [invoices]);

  const classEnrollments = useMemo(() => {
    if (!classId || !activeTerm) return [];
    return enrollments.filter((e) => String(e.class_assigned) === classId && e.term === activeTerm.id);
  }, [enrollments, classId, activeTerm]);

  const toGenerate = classEnrollments.filter((e) => !invoicedEnrollmentIds.has(e.id));
  const alreadyInvoiced = classEnrollments.length - toGenerate.length;

  // Only the school admin can create invoices
  if (user?.role !== 'school_admin') return null;

  const handleGenerate = async () => {
    setResult(null);
    setRunning(true);
    let created = 0;
    let skipped = 0;
    const failures: string[] = [];

    for (const enrollment of toGenerate) {
      try {
        await apiClient.post(`/invoices/generate/${enrollment.id}/`);
        created += 1;
      } catch (err: any) {
        const message = errorText(err.response?.data, 'Could not create the invoice.');
        if (message.toLowerCase().includes('already exists')) {
          skipped += 1;
        } else {
          failures.push(`${studentName(enrollment.student)}: ${message}`);
        }
      }
    }

    setResult({ created, skipped, failures });
    setRunning(false);
    onDone();
  };

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Create invoices</p>
          <p className="mt-1 text-[13.5px] text-muted">
            Bill every enrolled student in a class for the active term.
          </p>
        </div>
        <Button type="button" size="sm" onClick={() => setOpen((v) => !v)}>
          {open ? 'Close' : 'Generate invoices'}
        </Button>
      </div>

      {open && (
        <div className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
          {loadError && <p role="alert" className="text-[13px] font-medium text-red">{loadError}</p>}

          {!loaded && !loadError && <p className="text-[13.5px] text-muted">Loading...</p>}

          {loaded && !activeTerm && (
            <p className="text-[13.5px] font-medium text-red">
              There is no active term. Set one in school setup first.
            </p>
          )}

          {loaded && activeTerm && (
            <>
              <p className="text-[13px] text-muted">
                Active term: <span className="font-semibold text-tx">{activeTerm.name}</span>
              </p>
              <div className="flex flex-col gap-1 sm:max-w-sm">
                <label htmlFor="gen-class" className={labelClass}>Class</label>
                <select
                  id="gen-class"
                  value={classId}
                  onChange={(e) => {
                    setClassId(e.target.value);
                    setResult(null);
                  }}
                  className={inputClass}
                >
                  <option value="">Choose a class</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {classId && (
                <p className="text-[13.5px]">
                  {classEnrollments.length} enrolled · {alreadyInvoiced} already invoiced ·{' '}
                  <span className="font-semibold">{toGenerate.length} to generate</span>
                </p>
              )}

              {classId && (
                <div className="flex gap-2.5">
                  <Button
                    type="button"
                    variant="red"
                    size="sm"
                    loading={running}
                    disabled={toGenerate.length === 0}
                    onClick={handleGenerate}
                  >
                    {running ? 'Creating...' : `Create ${toGenerate.length} invoice${toGenerate.length === 1 ? '' : 's'}`}
                  </Button>
                </div>
              )}
            </>
          )}

          {result && (
            <div role="status" className="flex flex-col gap-1 text-[13.5px]">
              <p className="font-semibold">
                Created {result.created}
                {result.skipped > 0 ? ` · skipped ${result.skipped} (already invoiced)` : ''}
                {result.failures.length > 0 ? ` · ${result.failures.length} failed` : ''}
              </p>
              {result.failures.map((f) => (
                <p key={f} className="font-medium capitalize-first text-red">{f}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export default GenerateInvoices;