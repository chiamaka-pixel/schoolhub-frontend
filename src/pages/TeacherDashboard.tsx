import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import GreetingCard from '../components/GreetingCard';
import Card from '../components/Card';
import StatCard from '../components/StatCard';
import Segmented from '../components/Segmented';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Toast, { useToast } from '../components/Toast';
import { TextField, SelectField } from '../components/Controls';
import Button from '../components/Button';

interface Student {
  id: number;
  status: string;
  username: string;
}
interface ClassOption {
  id: number;
  name: string;
}
interface Subject {
  id: number;
  name: string;
}
interface Term {
  id: number;
  name: string;
}

function nameOf(value: string) {
  return value.split('_').join(' ');
}

function TeacherDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [attStudent, setAttStudent] = useState('');
  const [attClass, setAttClass] = useState('');
  const [attDate, setAttDate] = useState('');
  const [attStatus, setAttStatus] = useState('present');
  const [savingAtt, setSavingAtt] = useState(false);

  const [resStudent, setResStudent] = useState('');
  const [resSubject, setResSubject] = useState('');
  const [resTerm, setResTerm] = useState('');
  const [resCA, setResCA] = useState('');
  const [resExam, setResExam] = useState('');
  const [savingRes, setSavingRes] = useState(false);

  const [toast, showToast] = useToast();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [studentsRes, classesRes, subjectsRes, termsRes] = await Promise.all([
          apiClient.get('/students/'),
          apiClient.get('/classes/'),
          apiClient.get('/subjects/'),
          apiClient.get('/terms/'),
        ]);
        setStudents(studentsRes.data);
        setClasses(classesRes.data);
        setSubjects(subjectsRes.data);
        setTerms(termsRes.data);
      } catch {
        setLoadError('Could not load your classes.');
        showToast('Could not load your classes.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAtt(true);
    try {
      await apiClient.post('/attendance/', {
        student: Number(attStudent),
        class_assigned: Number(attClass),
        date: attDate,
        status: attStatus,
      });
      setAttStudent('');
      setAttClass('');
      setAttDate('');
      setAttStatus('present');
      showToast('Attendance recorded.');
    } catch {
      showToast('Could not record attendance. Check the details.');
    } finally {
      setSavingAtt(false);
    }
  };

  const handleEnterResult = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRes(true);
    try {
      await apiClient.post('/results/', {
        student: Number(resStudent),
        subject: Number(resSubject),
        term: Number(resTerm),
        ca_score: Number(resCA),
        exam_score: Number(resExam),
      });
      setResStudent('');
      setResSubject('');
      setResTerm('');
      setResCA('');
      setResExam('');
      showToast('Result saved.');
    } catch {
      showToast('Could not save result. Check the details.');
    } finally {
      setSavingRes(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[200px] w-full rounded-hero" />
        <div className="flex flex-wrap gap-4">
          <Skeleton className="h-[132px] min-w-[200px] flex-1 rounded-card" />
          <Skeleton className="h-[132px] min-w-[200px] flex-1 rounded-card" />
          <Skeleton className="h-[132px] min-w-[200px] flex-1 rounded-card" />
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <Skeleton className="h-[360px] w-full rounded-card" />
          <Skeleton className="h-[360px] w-full rounded-card" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <GreetingCard
        note={
          `${classes.length} ${classes.length === 1 ? 'class' : 'classes'} · ${subjects.length} ${subjects.length === 1 ? 'subject' : 'subjects'} ready to record`
        }
      />

      {loadError && <p className="text-sm text-red">{loadError}</p>}

      <section className="flex flex-wrap gap-4">
        <StatCard variant="red" label="My students" value={students.length} note="Assigned to you" />
        <StatCard label="My subjects" value={subjects.length} note="Available to record results" />
        <StatCard label="My classes" value={classes.length} note="Across the school" />
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Mark attendance</p>
          <form onSubmit={handleMarkAttendance} className="flex flex-col gap-3.5">
            <SelectField
              id="td-att-student"
              label="Student"
              value={attStudent}
              onChange={(e) => setAttStudent(e.target.value)}
              emptyOption="-- Select Student --"
              options={students.map((s) => ({ value: String(s.id), label: nameOf(s.username) }))}
              required
            />
            <SelectField
              id="td-att-class"
              label="Class"
              value={attClass}
              onChange={(e) => setAttClass(e.target.value)}
              emptyOption="-- Select Class --"
              options={classes.map((c) => ({ value: String(c.id), label: nameOf(c.name) }))}
              required
            />
            <TextField id="td-att-date" label="Date" type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} required />
            <div className="flex flex-col">
              <p className="mb-1.5 block text-[13px] font-semibold" id="td-att-status-label">Status</p>
              <Segmented
                options={[
                  { value: 'present', label: 'Present' },
                  { value: 'absent', label: 'Absent' },
                  { value: 'late', label: 'Late' },
                  { value: 'excused', label: 'Excused' },
                ]}
                value={attStatus}
                onChange={setAttStatus}
                ariaLabel="Attendance status"
              />
            </div>
            <Button type="submit" variant="red" loading={savingAtt}>Save attendance</Button>
          </form>
        </Card>

        <Card className="flex flex-col gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Enter result</p>
          <form onSubmit={handleEnterResult} className="flex flex-col gap-3.5">
            <SelectField
              id="td-res-student"
              label="Student"
              value={resStudent}
              onChange={(e) => setResStudent(e.target.value)}
              emptyOption="-- Select Student --"
              options={students.map((s) => ({ value: String(s.id), label: nameOf(s.username) }))}
              required
            />
            <SelectField
              id="td-res-subject"
              label="Subject"
              value={resSubject}
              onChange={(e) => setResSubject(e.target.value)}
              emptyOption="-- Select Subject --"
              options={subjects.map((s) => ({ value: String(s.id), label: s.name }))}
              required
            />
            <SelectField
              id="td-res-term"
              label="Term"
              value={resTerm}
              onChange={(e) => setResTerm(e.target.value)}
              emptyOption="-- Select Term --"
              options={terms.map((t) => ({ value: String(t.id), label: t.name }))}
              required
            />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <TextField id="td-res-ca" label="CA score" type="number" min={0} max={100} value={resCA} onChange={(e) => setResCA(e.target.value)} required />
              <TextField id="td-res-exam" label="Exam score" type="number" min={0} max={100} value={resExam} onChange={(e) => setResExam(e.target.value)} required />
            </div>
            <Button type="submit" variant="red" loading={savingRes}>Save result</Button>
          </form>
        </Card>
      </div>

      {classes.length === 0 && (
        <EmptyState title="No classes assigned yet" hint="Your classes will appear once they are set up." />
      )}

      <Toast message={toast} />
    </div>
  );
}

export default TeacherDashboard;
