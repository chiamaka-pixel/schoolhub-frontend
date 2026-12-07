import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ClipboardList } from 'lucide-react';
import apiClient from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import { inputClass, labelClass } from '../components/Controls';

interface SubjectItem {
  id: number;
  name: string;
  code: string;
  scored?: number;
}

interface StudentRow {
  id: number;
  name: string;
  ca_score: string | null;
  exam_score: string | null;
}

interface ResultsData {
  id: number;
  name: string;
  term: { id: number; name: string; session: string };
  limits: { ca_max: number; exam_max: number };
  enrolled_count: number;
  subjects: SubjectItem[];
  subject: SubjectItem | null;
  students: StudentRow[];
}

type Draft = Record<number, { ca: string; exam: string }>;

function gradeFor(total: number) {
  if (total >= 70) return 'A';
  if (total >= 60) return 'B';
  if (total >= 50) return 'C';
  if (total >= 45) return 'D';
  if (total >= 40) return 'E';
  return 'F';
}

function errorText(data: any, fallback: string): string {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (Array.isArray(data)) return data.map(String).join(' ');
  const parts = Object.values(data).flat().map(String);
  return parts.length ? parts.join(' ') : fallback;
}

function ClassResults() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [meta, setMeta] = useState<ResultsData | null>(null);
  const storageKey = `results-subject-${id}`;
  const [subjectId, setSubjectId] = useState(() => {
    try {
      return sessionStorage.getItem(storageKey) ?? '';
    } catch {
      return '';
    }
  });
  const [draft, setDraft] = useState<Draft>({});
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setFetching(true);
      setError('');
      try {
        const response = await apiClient.get(`/classes/${id}/results/`, {
          params: subjectId ? { subject: subjectId } : {},
        });
        if (cancelled) return;
        const data: ResultsData = response.data;
        setMeta(data);
        const next: Draft = {};
        data.students.forEach((s) => {
          next[s.id] = {
            ca: s.ca_score === null ? '' : String(Number(s.ca_score)),
            exam: s.exam_score === null ? '' : String(Number(s.exam_score)),
          };
        });
        setDraft(next);
      } catch (err: any) {
        if (cancelled) return;
        const status = err.response?.status;
        if (status === 403 && subjectId) {
          // A subject remembered from another login may not belong to this teacher. Start fresh.
          try {
            sessionStorage.removeItem(storageKey);
          } catch {
            /* ignore */
          }
          setSubjectId('');
        } else if (status === 403) setError("You don't have access to enter results for this class.");
        else if (status === 404) setError('Class not found.');
        else setError(errorText(err.response?.data, 'Something went wrong. Please try again.'));
      } finally {
        if (!cancelled) setFetching(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, subjectId, reloadKey]);

  const backButton = (
    <button
      type="button"
      onClick={() => navigate(`/classes/${id}`)}
      className="inline-flex min-h-[44px] items-center gap-2 text-[13.5px] font-semibold text-muted transition-colors hover:text-red"
    >
      <ArrowLeft size={16} strokeWidth={1.8} aria-hidden />
      Back to class
    </button>
  );

  if (!meta && fetching) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[44px] w-48 rounded-card" />
        <Skeleton className="h-[260px] w-full rounded-card" />
      </div>
    );
  }

  if (error || !meta) {
    return (
      <div className="flex flex-col gap-3">
        {backButton}
        <p className="text-sm font-medium text-red">{error || 'Could not load results.'}</p>
      </div>
    );
  }

  const { ca_max: caMax, exam_max: examMax } = meta.limits;

  const rowError = (row: { ca: string; exam: string } | undefined) => {
    if (!row) return '';
    const touched = row.ca !== '' || row.exam !== '';
    if (!touched) return '';
    if (row.ca === '' || row.exam === '') return 'Enter both scores.';
    const ca = Number(row.ca);
    const exam = Number(row.exam);
    if (Number.isNaN(ca) || ca < 0 || ca > caMax) return `CA must be between 0 and ${caMax}.`;
    if (Number.isNaN(exam) || exam < 0 || exam > examMax) return `Exam must be between 0 and ${examMax}.`;
    return '';
  };

  const touchedRows = meta.students.filter((s) => {
    const row = draft[s.id];
    return row && (row.ca !== '' || row.exam !== '');
  });
  const hasErrors = meta.students.some((s) => rowError(draft[s.id]) !== '');
  const savedCount = meta.students.filter((s) => s.ca_score !== null && s.exam_score !== null).length;

  const setField = (studentId: number, field: 'ca' | 'exam', value: string) => {
    setSaveMessage('');
    setSaveError('');
    setDraft((d) => ({ ...d, [studentId]: { ...(d[studentId] ?? { ca: '', exam: '' }), [field]: value } }));
  };

  const handleSave = async () => {
    if (!meta.subject) return;
    setSaveError('');
    setSaveMessage('');

    if (touchedRows.length === 0) {
      setSaveError('Enter scores for at least one student.');
      return;
    }

    const records = touchedRows.map((s) => ({
      student: s.id,
      ca_score: Number(draft[s.id].ca),
      exam_score: Number(draft[s.id].exam),
    }));

    setSaving(true);
    try {
      await apiClient.post(`/classes/${id}/results/`, { subject: meta.subject.id, records });
      setSaveMessage(`Saved scores for ${records.length} student${records.length === 1 ? '' : 's'}.`);
      setReloadKey((k) => k + 1);
    } catch (err: any) {
      setSaveError(errorText(err.response?.data, 'Could not save the scores. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        {backButton}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[28px] capitalize">{meta.name} results</h1>
          <span className="inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold">
            {meta.term.name} · {meta.term.session}
          </span>
        </div>
      </div>

      {meta.subjects.length === 0 ? (
        <Card>
          <EmptyState
            icon={ClipboardList}
            title="No subjects to score."
            hint="Teachers are given subjects through the timetable. Ask your admin to add you to this class's timetable."
          />
        </Card>
      ) : (
        <Card className="flex flex-col gap-4">
          <div className="flex flex-col gap-1 sm:max-w-sm">
            <label htmlFor="res-subject" className={labelClass}>Subject</label>
            <select
              id="res-subject"
              value={subjectId}
              onChange={(e) => {
                            const chosen = e.target.value;
                setSubjectId(chosen);
                try {
                  sessionStorage.setItem(storageKey, chosen);
                } catch {
                  /* ignore */
                }
                setSaveMessage('');
                setSaveError('');
              }}
              className={inputClass}
            >
              <option value="">Choose a subject</option>
              {meta.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}) · {s.scored ?? 0}/{meta.enrolled_count} scored
                </option>
              ))}
            </select>
          </div>

          {!subjectId ? (
            <p className="text-[13.5px] text-muted">Choose a subject to enter or view its scores.</p>
          ) : fetching ? (
            <Skeleton className="h-[200px] w-full rounded-card" />
          ) : meta.students.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No students enrolled this term."
              hint="Enrol students into this class to enter their scores."
            />
          ) : (
            <>
              <p className="text-[13px] text-muted">
                CA is out of {caMax} and Exam is out of {examMax}. Leave a student empty to skip them.
              </p>
              <p className="text-[12.5px] text-muted">
                {savedCount} of {meta.students.length} saved for {meta.subject ? meta.subject.name : 'this subject'}
              </p>

              <div className="hidden grid-cols-[1fr_110px_110px_70px_50px] gap-3 border-b border-line pb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted sm:grid">
                <span>Student</span>
                <span>CA / {caMax}</span>
                <span>Exam / {examMax}</span>
                <span>Total</span>
                <span>Grade</span>
              </div>

              <ul className="flex flex-col">
                {meta.students.map((s) => {
                  const row = draft[s.id] ?? { ca: '', exam: '' };
                  const err = rowError(row);
                  const complete = row.ca !== '' && row.exam !== '' && err === '';
                  const total = complete ? Number(row.ca) + Number(row.exam) : null;
                  const boxClass = `${inputClass} ${err ? 'border-red' : ''}`;
                  const savedCa = s.ca_score === null ? '' : String(Number(s.ca_score));
                  const savedExam = s.exam_score === null ? '' : String(Number(s.exam_score));
                  const isSaved = s.ca_score !== null && s.exam_score !== null;
                  const isChanged = isSaved && (row.ca !== savedCa || row.exam !== savedExam);
                  const tag = !isSaved ? (
                    <span className="inline-block whitespace-nowrap rounded-full border border-line bg-white px-2 py-[2px] text-[11.5px] font-semibold text-muted">
                      Not saved
                    </span>
                  ) : isChanged ? (
                    <span className="inline-block whitespace-nowrap rounded-full border border-red bg-white px-2 py-[2px] text-[11.5px] font-semibold text-red">
                      Changed
                    </span>
                  ) : (
                    <span className="inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2 py-[2px] text-[11.5px] font-semibold">
                      Saved
                    </span>
                  );
                  return (
                    <li
                      key={s.id}
                      className="grid grid-cols-2 items-center gap-3 border-b border-line py-3 last:border-b-0 sm:grid-cols-[1fr_110px_110px_70px_50px]"
                    >
                      <span className="col-span-2 flex min-w-0 flex-wrap items-center gap-2 font-semibold capitalize sm:col-span-1">{s.name}{tag}</span>

                      <div className="flex flex-col gap-1">
                        <label htmlFor={`ca-${s.id}`} className="text-[12px] text-muted sm:hidden">
                          CA / {caMax}
                        </label>
                        <input
                          id={`ca-${s.id}`}
                          aria-label={`CA score for ${s.name}`}
                          type="number"
                          inputMode="decimal"
                          min="0"
                          max={caMax}
                          step="0.01"
                          value={row.ca}
                          onChange={(e) => setField(s.id, 'ca', e.target.value)}
                          className={boxClass}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label htmlFor={`exam-${s.id}`} className="text-[12px] text-muted sm:hidden">
                          Exam / {examMax}
                        </label>
                        <input
                          id={`exam-${s.id}`}
                          aria-label={`Exam score for ${s.name}`}
                          type="number"
                          inputMode="decimal"
                          min="0"
                          max={examMax}
                          step="0.01"
                          value={row.exam}
                          onChange={(e) => setField(s.id, 'exam', e.target.value)}
                          className={boxClass}
                        />
                      </div>

                      <span className="font-semibold tabular-nums">
                        <span className="text-[12px] font-normal text-muted sm:hidden">Total </span>
                        {total === null ? '–' : total}
                      </span>
                      <span className="font-display text-[18px] font-bold">
                        <span className="font-sans text-[12px] font-normal text-muted sm:hidden">Grade </span>
                        {total === null ? '–' : gradeFor(total)}
                      </span>

                      {err && (
                        <p role="alert" className="col-span-2 text-[12.5px] font-medium text-red sm:col-span-5">
                          {err}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>

              {saveError && (
                <p role="alert" className="text-[13px] font-medium text-red">{saveError}</p>
              )}
              {saveMessage && (
                <p role="status" className="text-[13px] font-medium text-ink">{saveMessage}</p>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  variant="red"
                  loading={saving}
                  disabled={hasErrors || touchedRows.length === 0}
                  onClick={handleSave}
                >
                  {saving ? 'Saving...' : 'Save scores'}
                </Button>
              </div>
            </>
          )}
        </Card>
      )}

      {subjectId && meta.subject && savedCount > 0 && (
        <Card className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Saved scores &middot; {meta.subject.name} &middot; {savedCount} of {meta.students.length}
          </p>
          <ul className="flex flex-col">
            {meta.students.map((s) => {
              if (s.ca_score === null || s.exam_score === null) return null;
              const t = Number(s.ca_score) + Number(s.exam_score);
              return (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3 last:border-b-0"
                >
                  <span className="font-semibold capitalize">{s.name}</span>
                  <span className="text-[13.5px] tabular-nums text-muted">
                    CA {Number(s.ca_score)} &middot; Exam {Number(s.exam_score)} &middot;{' '}
                    <span className="font-semibold text-ink">
                      Total {t} &middot; {gradeFor(t)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}

export default ClassResults;