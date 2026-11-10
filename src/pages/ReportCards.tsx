import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Printer } from 'lucide-react';
import apiClient from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import { inputClass, labelClass } from '../components/Controls';

interface SubjectRow {
  subject: string;
  code: string;
  ca_score: string;
  exam_score: string;
  total: string;
  grade: string;
}

interface CardData {
  student: { id: number; name: string };
  subjects: SubjectRow[];
  subjects_count: number;
  total: string;
  average: string | null;
  grade: string | null;
  position: number | null;
  position_text: string | null;
}

interface ReportData {
  school: string;
  class: { id: number; name: string };
  term: { id: number; name: string; session: string };
  ranked_count: number;
  cards: CardData[];
}

const num = (value: string) => String(Number(value));

function ReportCards() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState<ReportData | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [studentId, setStudentId] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setFetching(true);
      setError('');
      try {
        const response = await apiClient.get(`/classes/${id}/report-cards/`);
        if (!cancelled) setData(response.data);
      } catch (err: any) {
        if (cancelled) return;
        const status = err.response?.status;
        if (status === 403) setError("You don't have access to report cards for this class.");
        else if (status === 404) setError('Class not found.');
        else setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
      } finally {
        if (!cancelled) setFetching(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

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

  if (fetching) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[44px] w-48 rounded-card" />
        <Skeleton className="h-[320px] w-full rounded-card" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col gap-3">
        {backButton}
        <p className="text-sm font-medium text-red">{error || 'Could not load report cards.'}</p>
      </div>
    );
  }

  const shown = studentId
    ? data.cards.filter((c) => String(c.student.id) === studentId)
    : data.cards;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 print:hidden">
        <div className="flex flex-col gap-1">
          {backButton}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] capitalize">{data.class.name} report cards</h1>
            <span className="inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold">
              {data.term.name} · {data.term.session}
            </span>
          </div>
        </div>

        {data.cards.length > 0 && (
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-1 sm:w-72">
              <label htmlFor="rc-student" className={labelClass}>Show</label>
              <select
                id="rc-student"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className={inputClass}
              >
                <option value="">All students</option>
                {data.cards.map((c) => (
                  <option key={c.student.id} value={c.student.id}>
                    {c.student.name}
                  </option>
                ))}
              </select>
            </div>
            <Button type="button" variant="red" onClick={() => window.print()}>
              <Printer size={16} strokeWidth={1.8} aria-hidden />
              Print
            </Button>
          </div>
        )}
      </div>

      {data.cards.length === 0 ? (
        <Card>
          <EmptyState
            icon={FileText}
            title="No students enrolled this term."
            hint="Enrol students into this class to see their report cards."
          />
        </Card>
      ) : (
        <div className="print-area flex flex-col gap-5">
          {shown.map((c) => (
            <article
              key={c.student.id}
              className="report-card rounded-card border border-line bg-white p-5 sm:p-8"
            >
              <header className="border-b-2 border-red pb-3 text-center">
                <h2 className="text-[22px] font-bold uppercase tracking-wide">{data.school}</h2>
                <p className="text-[14px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Report Card
                </p>
                <p className="text-[13px] text-muted">
                  {data.term.name} · {data.term.session}
                </p>
              </header>

              <div className="grid grid-cols-1 gap-1 py-4 text-[14px] sm:grid-cols-2">
                <p>
                  <span className="text-muted">Student: </span>
                  <span className="font-semibold capitalize">{c.student.name}</span>
                </p>
                <p>
                  <span className="text-muted">Class: </span>
                  <span className="font-semibold capitalize">{data.class.name}</span>
                </p>
              </div>

              {c.subjects.length === 0 ? (
                <p className="py-4 text-[13.5px] text-muted">No scores have been entered yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13.5px]">
                    <thead>
                      <tr className="border-b border-line text-xs uppercase tracking-[0.1em] text-muted">
                        <th className="py-2 pr-3 font-semibold">Subject</th>
                        <th className="py-2 pr-3 font-semibold">CA</th>
                        <th className="py-2 pr-3 font-semibold">Exam</th>
                        <th className="py-2 pr-3 font-semibold">Total</th>
                        <th className="py-2 font-semibold">Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {c.subjects.map((s) => (
                        <tr key={s.code + s.subject} className="border-b border-line last:border-b-0">
                          <td className="py-2 pr-3 font-semibold">{s.subject}</td>
                          <td className="py-2 pr-3 tabular-nums">{num(s.ca_score)}</td>
                          <td className="py-2 pr-3 tabular-nums">{num(s.exam_score)}</td>
                          <td className="py-2 pr-3 font-semibold tabular-nums">{num(s.total)}</td>
                          <td className="py-2 font-display text-[16px] font-bold">{s.grade}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 border-t-2 border-red pt-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-muted">Total</p>
                  <p className="text-[18px] font-bold tabular-nums">{num(c.total)}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-muted">Average</p>
                  <p className="text-[18px] font-bold tabular-nums">
                    {c.average === null ? '–' : num(c.average)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-muted">Grade</p>
                  <p className="font-display text-[18px] font-bold">{c.grade ?? '–'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-muted">Position</p>
                  <p className="text-[18px] font-bold">
                    {c.position_text ? `${c.position_text} of ${data.ranked_count}` : '–'}
                  </p>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 text-[12.5px] text-muted sm:grid-cols-2">
                <p className="border-t border-line pt-1">Class teacher's signature</p>
                <p className="border-t border-line pt-1">Principal's signature</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReportCards;