import { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { InputHTMLAttributes } from 'react';
import {
  ArrowRight, Building2, Clock, Search, Users,
} from 'lucide-react';
import apiClient from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Drawer from '../components/Drawer';
import Toast, { useToast } from '../components/Toast';
import { TextField, SelectField, inputClass, labelClass } from '../components/Controls';
import Segmented from '../components/Segmented';
import { X } from 'lucide-react';

interface School {
  id: number;
  name: string;
  school_type: string;
  logo: string | null;
}
interface Student {
  id: number;
  user: number;
  username: string;
  status: string;
  admission_date: string | null;
  school: number;
}
interface Teacher {
  id: number;
  department: string;
  username: string;
  school: number;
}
interface AcademicLevel {
  id: number;
  name: string;
  order: number;
}
interface AcademicSession {
  id: number;
  name: string;
  is_active: boolean;
}
interface Term {
  id: number;
  name: string;
  session: number;
  is_active: boolean;
}
interface ClassOption {
  id: number;
  name: string;
  level: number;
}
interface Subject {
  id: number;
  name: string;
  code: string;
}

type SetupTab = 'levels' | 'sessions' | 'terms' | 'classes' | 'subjects' | 'settings';

const SETUP_TABS: SetupTab[] = ['levels', 'sessions', 'terms', 'classes', 'subjects', 'settings'];

const TAB_LABELS: Record<SetupTab, string> = {
  levels: 'Levels',
  sessions: 'Sessions',
  terms: 'Terms',
  classes: 'Classes',
  subjects: 'Subjects',
  settings: 'Settings',
};

function initials(name: string) {
  const parts = name.split('_').join(' ').split(' ').filter(Boolean);
  if (parts.length === 0) return '--';
  return parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

function nameOf(value: string) {
  return value.split('_').join(' ');
}

interface AllData {
  school: School | null;
  students: Student[];
  teachers: Teacher[];
  levels: AcademicLevel[];
  sessions: AcademicSession[];
  terms: Term[];
  classes: ClassOption[];
  subjects: Subject[];
}

async function fetchAll(schoolId: number): Promise<AllData> {
  const [school, students, teachers, levels, sessions, terms, classes, subjects] = await Promise.all([
    apiClient.get(`/schools/${schoolId}/`),
    apiClient.get('/students/'),
    apiClient.get('/teachers/'),
    apiClient.get('/levels/'),
    apiClient.get('/sessions/'),
    apiClient.get('/terms/'),
    apiClient.get('/classes/'),
    apiClient.get('/subjects/'),
  ]);
  const schoolSessions: AcademicSession[] = sessions.data.filter((s: AcademicSession & { school: number }) => s.school === schoolId);
  const schoolSessionIds = schoolSessions.map((s) => s.id);
  return {
    school: school.data as School,
    students: students.data.filter((s: Student & { school: number }) => s.school === schoolId),
    teachers: teachers.data.filter((t: Teacher & { school: number }) => t.school === schoolId),
    levels: levels.data.filter((l: AcademicLevel & { school: number }) => l.school === schoolId),
    sessions: schoolSessions,
    terms: terms.data.filter((t: Term & { 'session': number }) => schoolSessionIds.includes(t.session)),
    classes: classes.data.filter((c: ClassOption & { school: number }) => c.school === schoolId),
    subjects: subjects.data.filter((s: Subject & { school: number }) => s.school === schoolId),
  };
}

function SchoolDetail() {
  const { id } = useParams();
  const [school, setSchool] = useState<School | null>(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [levels, setLevels] = useState<AcademicLevel[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [error, setError] = useState('');

  const [showStudentForm, setShowStudentForm] = useState(false);
  const [showTeacherForm, setShowTeacherForm] = useState(false);
  const [showParentForm, setShowParentForm] = useState(false);

  const [studentUsername, setStudentUsername] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentGender, setStudentGender] = useState('');

  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherDepartment, setTeacherDepartment] = useState('');

  const [parentUsername, setParentUsername] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPassword, setParentPassword] = useState('');
  const [parentStudentId, setParentStudentId] = useState('');

  const [levelName, setLevelName] = useState('');
  const [levelOrder, setLevelOrder] = useState('');

  const [sessionName, setSessionName] = useState('');

  const [termName, setTermName] = useState('');
  const [termSession, setTermSession] = useState('');

  const [className, setClassName] = useState('');
  const [classLevel, setClassLevel] = useState('');

  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');

  const [studentQuery, setStudentQuery] = useState('');
  const [teacherQuery, setTeacherQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [toast, showToast] = useToast();

  const [activeTab, setActiveTab] = useState<SetupTab>('levels');
  const [showSetupForm, setShowSetupForm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pendingDelete, setPendingDelete] = useState<{ key: string; endpoint: string; id: number; name: string } | null>(null);

  const applyData = (data: AllData) => {
    setSchool(data.school);
    setStudents(data.students);
    setTeachers(data.teachers);
    setLevels(data.levels);
    setSessions(data.sessions);
    setTerms(data.terms);
    setClasses(data.classes);
    setSubjects(data.subjects);
  };

  useEffect(() => {
    if (!id) return;
    const schoolId = Number(id);
    const loadData = async () => {
      try {
        const data = await fetchAll(schoolId);
        applyData(data);
      } catch {
        setError('Could not load school details.');
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  }, [id]);

  const fetchData = async () => {
    if (!id) return;
    try {
      applyData(await fetchAll(Number(id)));
      setError('');
    } catch {
      setError('Could not load school details.');
    }
  };

  const resetError = (key: string) => {
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const fail = (key: string, message: string) => {
    setErrors((prev) => ({ ...prev, [key]: message }));
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as SetupTab);
    setShowSetupForm(false);
    setPendingDelete(null);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/create-student/', {
        username: studentUsername,
        email: studentEmail,
        password: studentPassword,
        gender: studentGender,
        school_id: Number(id),
      });
      setStudentUsername(''); setStudentEmail(''); setStudentPassword(''); setStudentGender('');
      setShowStudentForm(false);
      showToast('Student admitted.');
      fetchData();
    } catch {
      showToast('Could not add student.');
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/create-teacher/', {
        username: teacherUsername,
        email: teacherEmail,
        password: teacherPassword,
        department: teacherDepartment,
        school_id: Number(id),
      });
      setTeacherUsername(''); setTeacherEmail(''); setTeacherPassword(''); setTeacherDepartment('');
      setShowTeacherForm(false);
      showToast('Teacher added.');
      fetchData();
    } catch {
      showToast('Could not add teacher.');
    }
  };

  const handleAddParent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/create-parent/', {
        username: parentUsername,
        email: parentEmail,
        password: parentPassword,
        student_id: Number(parentStudentId),
        school_id: Number(id),
      });
      setParentUsername(''); setParentEmail(''); setParentPassword(''); setParentStudentId('');
      setShowParentForm(false);
      showToast('Parent created and linked.');
      fetchData();
    } catch {
      showToast('Could not add parent. Check the student and try again.');
    }
  };

  const handleLogoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoFile) {
      fail('settings.logo', 'Choose an image first.');
      return;
    }

    const formData = new FormData();
    formData.append('logo', logoFile);

    try {
      await apiClient.patch(`/schools/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Logo uploaded.');
      setLogoFile(null);
      resetError('settings.logo');
      fetchData();
    } catch (err) {
      const detail = (err as { response?: { data?: { logo?: string[] } } })?.response?.data?.logo?.[0];
      showToast(detail || 'Could not upload logo.');
    }
  };

  const handleAddLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!levelName.trim()) errs['level.name'] = 'Level name is required.';
    if (!levelOrder.trim()) {
      errs['level.order'] = 'Order is required.';
    } else if (!/^\d+$/.test(levelOrder.trim())) {
      errs['level.order'] = 'Order must be a whole number.';
    }
    setErrors((prev) => ({ ...prev, ...errs }));
    if (Object.keys(errs).length > 0) return;
    try {
      await apiClient.post('/levels/', {
        name: levelName,
        order: Number(levelOrder),
        school_id: Number(id),
      });
      setLevelName(''); setLevelOrder('');
      setShowSetupForm(false);
      showToast('Level saved.');
      fetchData();
    } catch {
      showToast('Could not add level.');
    }
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!sessionName.trim()) errs['session.name'] = 'Session name is required.';
    else if (!/^\d{4}\/\d{4}$/.test(sessionName.trim())) errs['session.name'] = 'Use a year range like 2026/2027.';
    setErrors((prev) => ({ ...prev, ...errs }));
    if (Object.keys(errs).length > 0) return;
    try {
      await apiClient.post('/sessions/', {
        name: sessionName,
        school_id: Number(id),
      });
      setSessionName('');
      setShowSetupForm(false);
      showToast('Session saved.');
      fetchData();
    } catch {
      showToast('Could not add session.');
    }
  };

  const handleAddTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!termName.trim()) errs['term.name'] = 'Term name is required.';
    if (!termSession) errs['term.session'] = 'Select a session.';
    setErrors((prev) => ({ ...prev, ...errs }));
    if (Object.keys(errs).length > 0) return;
    try {
      await apiClient.post('/terms/', {
        name: termName,
        session: Number(termSession),
        school_id: Number(id),
      });
      setTermName(''); setTermSession('');
      setShowSetupForm(false);
      showToast('Term saved.');
      fetchData();
    } catch {
      showToast('Could not add term.');
    }
  };

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!className.trim()) errs['class.name'] = 'Class name is required.';
    if (!classLevel) errs['class.level'] = 'Select a level.';
    setErrors((prev) => ({ ...prev, ...errs }));
    if (Object.keys(errs).length > 0) return;
    try {
      await apiClient.post('/classes/', {
        name: className,
        level: Number(classLevel),
        school_id: Number(id),
      });
      setClassName(''); setClassLevel('');
      setShowSetupForm(false);
      showToast('Class saved.');
      fetchData();
    } catch {
      showToast('Could not add class.');
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!subjectName.trim()) errs['subject.name'] = 'Subject name is required.';
    if (!subjectCode.trim()) errs['subject.code'] = 'Subject code is required.';
    setErrors((prev) => ({ ...prev, ...errs }));
    if (Object.keys(errs).length > 0) return;
    try {
      await apiClient.post('/subjects/', {
        name: subjectName,
        code: subjectCode,
        school_id: Number(id),
      });
      setSubjectName(''); setSubjectCode('');
      setShowSetupForm(false);
      showToast('Subject saved.');
      fetchData();
    } catch {
      showToast('Could not add subject.');
    }
  };

  const handleDeleteSetup = async () => {
    if (!pendingDelete) return;
    const { endpoint, id: itemId, name, key } = pendingDelete;
    try {
      await apiClient.delete(`/${endpoint}/${itemId}/`);
      showToast(`${name} deleted.`);
      setPendingDelete(null);
      resetError(`delete.${key}`);
      fetchData();
    } catch {
      showToast(`Could not delete ${name.toLowerCase()}.`);
      setPendingDelete(null);
    }
  };

  const studentQueryLower = studentQuery.trim().toLowerCase();
  const visibleStudents = useMemo(
    () => students.filter((s) => !studentQueryLower || s.username.toLowerCase().includes(studentQueryLower)),
    [students, studentQueryLower]
  );
  const teacherQueryLower = teacherQuery.trim().toLowerCase();
  const visibleTeachers = useMemo(
    () => teachers.filter((t) => !teacherQueryLower || t.username.toLowerCase().includes(teacherQueryLower) || (t.department || '').toLowerCase().includes(teacherQueryLower)),
    [teachers, teacherQueryLower]
  );

  const levelNameById = useMemo(() => {
    const map = new Map<number, string>();
    levels.forEach((l) => map.set(l.id, l.name));
    return map;
  }, [levels]);

  const sessionNameById = useMemo(() => {
    const map = new Map<number, string>();
    sessions.forEach((s) => map.set(s.id, s.name));
    return map;
  }, [sessions]);

  const tabCounts: Record<SetupTab, number | null> = {
    levels: levels.length,
    sessions: sessions.length,
    terms: terms.length,
    classes: classes.length,
    subjects: subjects.length,
    settings: null,
  };

  if (error && !loading && !school) return <p className="text-sm text-red">{error}</p>;

  if (loading || !school) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-4">
          <Skeleton className="h-[132px] min-w-[180px] flex-1 rounded-card" />
          <Skeleton className="h-[132px] min-w-[180px] flex-1 rounded-card" />
          <Skeleton className="h-[132px] min-w-[180px] flex-1 rounded-card" />
        </div>
        <Skeleton className="h-[110px] w-full rounded-card" />
        <Skeleton className="h-[320px] w-full rounded-card" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-wrap gap-4">
        <StatCard label="Students" value={students.length} note="Enrolled in this school" />
        <StatCard label="Teachers" value={teachers.length} note="On the teaching staff" />
        <StatCard label="Classes" value={classes.length} note={`${subjects.length} ${subjects.length === 1 ? 'subject' : 'subjects'} offered`} />
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Students · {students.length}</p>
            <Button size="sm" onClick={() => setShowStudentForm(true)}>Admit student</Button>
          </div>
          {showStudentForm && (
            <form onSubmit={handleAddStudent} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
              <TextField id="sd-student-name" label="Username" value={studentUsername} onChange={(e) => setStudentUsername(e.target.value)} required />
              <TextField id="sd-student-email" label="Email" type="email" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} required />
              <TextField id="sd-student-password" label="Password" type="password" value={studentPassword} onChange={(e) => setStudentPassword(e.target.value)} required />
              <SelectField
                id="sd-student-gender"
                label="Gender"
                value={studentGender}
                onChange={(e) => setStudentGender(e.target.value)}
                emptyOption="-- Select Gender --"
                options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]}
              />
              <div className="flex gap-2.5">
                <Button type="submit" variant="red" size="sm">Save student</Button>
                <Button type="button" size="sm" onClick={() => setShowStudentForm(false)}>Cancel</Button>
              </div>
            </form>
          )}
          <div className="relative w-full sm:w-64 sm:self-end">
            <Search size={18} strokeWidth={1.8} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Search students"
              aria-label="Search students in this school"
              className="min-h-[44px] w-full rounded-btn border border-line bg-white pl-[42px] pr-3.5 transition-colors duration-150 hover:border-[#c9c4be]"
            />
          </div>
          <div className="flex flex-col gap-2.5">
            {visibleStudents.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => setSelectedStudent(student)}
                aria-label={`Open details for ${nameOf(student.username)}`}
                className="flex min-h-[44px] items-center justify-between gap-4 rounded-panel border border-line bg-white px-3.5 py-3 text-left transition-colors duration-150 hover:border-red"
              >
                <span className="flex items-center gap-3.5">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-btn font-display text-[15px] font-bold text-white ${student.id % 3 === 0 ? 'bg-red' : 'bg-ink'}`}>
                    {initials(student.username)}
                  </span>
                  <span className="font-semibold capitalize">{nameOf(student.username)}</span>
                </span>
                <span className="flex items-center gap-2.5">
                  <span className="inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold capitalize text-[#3a3733]">
                    {student.status}
                  </span>
                  <ArrowRight size={16} aria-hidden className="text-muted transition-colors duration-150" />
                </span>
              </button>
            ))}
          </div>
          {visibleStudents.length === 0 && (
            <EmptyState
              icon={studentQueryLower ? Search : Users}
              title={studentQueryLower ? 'No student matches that search' : 'No students admitted yet'}
              hint={studentQueryLower ? 'Try a different name.' : 'Use the button above to admit your first student.'}
            />
          )}
        </Card>

        <Card className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Teachers · {teachers.length}</p>
            <Button size="sm" onClick={() => setShowTeacherForm(true)}>Add teacher</Button>
          </div>
          {showTeacherForm && (
            <form onSubmit={handleAddTeacher} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
              <TextField id="sd-teacher-name" label="Username" value={teacherUsername} onChange={(e) => setTeacherUsername(e.target.value)} required />
              <TextField id="sd-teacher-email" label="Email" type="email" value={teacherEmail} onChange={(e) => setTeacherEmail(e.target.value)} required />
              <TextField id="sd-teacher-password" label="Password" type="password" value={teacherPassword} onChange={(e) => setTeacherPassword(e.target.value)} required />
              <TextField id="sd-teacher-dept" label="Department" value={teacherDepartment} onChange={(e) => setTeacherDepartment(e.target.value)} />
              <div className="flex gap-2.5">
                <Button type="submit" variant="red" size="sm">Save teacher</Button>
                <Button type="button" size="sm" onClick={() => setShowTeacherForm(false)}>Cancel</Button>
              </div>
            </form>
          )}
          <div className="relative w-full sm:w-64 sm:self-end">
            <Search size={18} strokeWidth={1.8} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={teacherQuery}
              onChange={(e) => setTeacherQuery(e.target.value)}
              placeholder="Search teachers"
              aria-label="Search teachers in this school"
              className="min-h-[44px] w-full rounded-btn border border-line bg-white pl-[42px] pr-3.5 transition-colors duration-150 hover:border-[#c9c4be]"
            />
          </div>
          <div className="flex flex-col gap-2.5">
            {visibleTeachers.map((teacher) => (
              <div
                key={teacher.id}
                className="flex min-h-[44px] items-center justify-between gap-4 rounded-panel border border-line bg-white px-3.5 py-3 transition-colors duration-150 hover:border-red"
              >
                <span className="flex items-center gap-3.5">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-btn font-display text-[15px] font-bold text-white ${teacher.id % 3 === 0 ? 'bg-red' : 'bg-ink'}`}>
                    {initials(teacher.username)}
                  </span>
                  <span className="font-semibold capitalize">{nameOf(teacher.username)}</span>
                </span>
                <span className="text-[13.5px] text-muted">{teacher.department ? nameOf(teacher.department) : 'No department'}</span>
              </div>
            ))}
          </div>
          {visibleTeachers.length === 0 && (
            <EmptyState
              icon={teacherQueryLower ? Search : Users}
              title={teacherQueryLower ? 'No teacher matches that search' : 'No teaching staff yet'}
              hint={teacherQueryLower ? 'Try a different name or department.' : 'Use the button above to add your first teacher.'}
            />
          )}
        </Card>
      </div>

      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">School setup</p>
          {activeTab !== 'settings' && (
            <Button size="sm" onClick={() => setShowSetupForm(!showSetupForm)} aria-expanded={showSetupForm}>
              {showSetupForm ? 'Cancel' : 'Add'}
            </Button>
          )}
        </div>
        <div>
          <Segmented
            options={SETUP_TABS.map((tab) => ({
              value: tab,
              label: tabCounts[tab] === null ? TAB_LABELS[tab] : `${TAB_LABELS[tab]} · ${tabCounts[tab]}`,
            }))}
            value={activeTab}
            onChange={handleTabChange}
            ariaLabel="School setup sections"
          />
        </div>

        {activeTab === 'levels' && (
          <>
            {showSetupForm && (
              <form onSubmit={handleAddLevel} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
                <SetupField
                  id="sd-level-name"
                  label="Level name"
                  placeholder="e.g. SS 2"
                  value={levelName}
                  onChange={(e) => { setLevelName(e.target.value); resetError('level.name'); }}
                  error={errors['level.name']}
                />
                <SetupField
                  id="sd-level-order"
                  label="Order"
                  placeholder="e.g. 1"
                  type="number"
                  min={1}
                  value={levelOrder}
                  onChange={(e) => { setLevelOrder(e.target.value); resetError('level.order'); }}
                  error={errors['level.order']}
                />
                <div className="flex gap-2.5">
                  <Button type="submit" variant="red" size="sm">Save level</Button>
                  <Button type="button" size="sm" onClick={() => setShowSetupForm(false)}>Cancel</Button>
                </div>
              </form>
            )}
            <SetupList
              items={levels.map((l) => ({
                key: String(l.id),
                label: nameOf(l.name),
                pills: [{ text: `Order ${l.order}`, kind: 'dark' }],
                endpoint: 'levels',
                name: nameOf(l.name),
              }))}
              pending={pendingDelete}
              onRequestDelete={setPendingDelete}
              onCancelDelete={() => setPendingDelete(null)}
              onConfirmDelete={handleDeleteSetup}
              emptyText="No levels yet. Add your first level."
            />
          </>
        )}

        {activeTab === 'sessions' && (
          <>
            {showSetupForm && (
              <form onSubmit={handleAddSession} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
                <SetupField
                  id="sd-session-name"
                  label="Session name"
                  placeholder="e.g. 2026/2027"
                  value={sessionName}
                  onChange={(e) => { setSessionName(e.target.value); resetError('session.name'); }}
                  error={errors['session.name']}
                />
                <div className="flex gap-2.5">
                  <Button type="submit" variant="red" size="sm">Save session</Button>
                  <Button type="button" size="sm" onClick={() => setShowSetupForm(false)}>Cancel</Button>
                </div>
              </form>
            )}
            <SetupList
              items={sessions.map((s) => ({
                key: String(s.id),
                label: nameOf(s.name),
                pills: [{ text: s.is_active ? 'Active' : 'Inactive', kind: s.is_active ? 'green' : 'neutral' }],
                endpoint: 'sessions',
                name: nameOf(s.name),
              }))}
              pending={pendingDelete}
              onRequestDelete={setPendingDelete}
              onCancelDelete={() => setPendingDelete(null)}
              onConfirmDelete={handleDeleteSetup}
              emptyText="No sessions yet. Add your first session."
            />
          </>
        )}

        {activeTab === 'terms' && (
          <>
            {showSetupForm && (
              <form onSubmit={handleAddTerm} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
                <SetupField
                  id="sd-term-name"
                  label="Term name"
                  placeholder="e.g. First Term"
                  value={termName}
                  onChange={(e) => { setTermName(e.target.value); resetError('term.name'); }}
                  error={errors['term.name']}
                />
                <div className="flex flex-col gap-1">
                  <label htmlFor="sd-term-session" className={labelClass}>Session</label>
                  <select
                    id="sd-term-session"
                    value={termSession}
                    onChange={(e) => { setTermSession(e.target.value); resetError('term.session'); }}
                    className={`${inputClass} ${errors['term.session'] ? 'border-red' : ''}`}
                  >
                    <option value="">-- Select Session --</option>
                    {sessions.map((s) => (
                      <option key={s.id} value={String(s.id)}>{nameOf(s.name)}</option>
                    ))}
                  </select>
                  {errors['term.session'] && <p className="text-[12.5px] font-semibold text-red">{errors['term.session']}</p>}
                </div>
                <div className="flex gap-2.5">
                  <Button type="submit" variant="red" size="sm">Save term</Button>
                  <Button type="button" size="sm" onClick={() => setShowSetupForm(false)}>Cancel</Button>
                </div>
              </form>
            )}
            <SetupList
              items={terms.map((t) => ({
                key: String(t.id),
                label: nameOf(t.name),
                pills: [
                  { text: nameOf(sessionNameById.get(t.session) || 'Unknown session'), kind: 'dark' },
                  { text: t.is_active ? 'Active' : 'Inactive', kind: t.is_active ? 'green' : 'neutral' },
                ],
                endpoint: 'terms',
                name: nameOf(t.name),
              }))}
              pending={pendingDelete}
              onRequestDelete={setPendingDelete}
              onCancelDelete={() => setPendingDelete(null)}
              onConfirmDelete={handleDeleteSetup}
              emptyText="No terms yet. Add your first term."
            />
          </>
        )}

        {activeTab === 'classes' && (
          <>
            {showSetupForm && (
              <form onSubmit={handleAddClass} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
                <SetupField
                  id="sd-class-name"
                  label="Class name"
                  placeholder="e.g. SS 2 Gold"
                  value={className}
                  onChange={(e) => { setClassName(e.target.value); resetError('class.name'); }}
                  error={errors['class.name']}
                />
                <div className="flex flex-col gap-1">
                  <label htmlFor="sd-class-level" className={labelClass}>Level</label>
                  <select
                    id="sd-class-level"
                    value={classLevel}
                    onChange={(e) => { setClassLevel(e.target.value); resetError('class.level'); }}
                    className={`${inputClass} ${errors['class.level'] ? 'border-red' : ''}`}
                  >
                    <option value="">-- Select Level --</option>
                    {levels.map((l) => (
                      <option key={l.id} value={String(l.id)}>{nameOf(l.name)}</option>
                    ))}
                  </select>
                  {errors['class.level'] && <p className="text-[12.5px] font-semibold text-red">{errors['class.level']}</p>}
                </div>
                <div className="flex gap-2.5">
                  <Button type="submit" variant="red" size="sm">Save class</Button>
                  <Button type="button" size="sm" onClick={() => setShowSetupForm(false)}>Cancel</Button>
                </div>
              </form>
            )}
            <SetupList
              items={classes.map((c) => ({
                key: String(c.id),
                label: nameOf(c.name),
                pills: [{ text: nameOf(levelNameById.get(c.level) || 'No level'), kind: 'dark' }],
                endpoint: 'classes',
                href: `/classes/${c.id}`,
                name: nameOf(c.name),
              }))}
              pending={pendingDelete}
              onRequestDelete={setPendingDelete}
              onCancelDelete={() => setPendingDelete(null)}
              onConfirmDelete={handleDeleteSetup}
              emptyText="No classes yet. Add your first class."
            />
          </>
        )}

        {activeTab === 'subjects' && (
          <>
            {showSetupForm && (
              <form onSubmit={handleAddSubject} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
                <SetupField
                  id="sd-subject-name"
                  label="Subject name"
                  value={subjectName}
                  onChange={(e) => { setSubjectName(e.target.value); resetError('subject.name'); }}
                  error={errors['subject.name']}
                />
                <SetupField
                  id="sd-subject-code"
                  label="Subject code"
                  value={subjectCode}
                  onChange={(e) => { setSubjectCode(e.target.value); resetError('subject.code'); }}
                  error={errors['subject.code']}
                />
                <div className="flex gap-2.5">
                  <Button type="submit" variant="red" size="sm">Save subject</Button>
                  <Button type="button" size="sm" onClick={() => setShowSetupForm(false)}>Cancel</Button>
                </div>
              </form>
            )}
            <SetupList
              items={subjects.map((s) => ({
                key: String(s.id),
                label: s.name,
                pills: [{ text: s.code, kind: 'dark' }],
                endpoint: 'subjects',
                name: s.name,
              }))}
              pending={pendingDelete}
              onRequestDelete={setPendingDelete}
              onCancelDelete={() => setPendingDelete(null)}
              onConfirmDelete={handleDeleteSetup}
              emptyText="No subjects yet. Add your first subject."
            />
          </>
        )}

        {activeTab === 'settings' && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {school.logo ? (
                <img src={school.logo} alt={`Logo of ${school.name}`} className="h-16 w-16 rounded-panel border border-line object-cover" />
              ) : (
                <span className="grid h-16 w-16 place-items-center rounded-panel bg-ink text-white">
                  <Building2 size={22} strokeWidth={1.8} aria-hidden />
                </span>
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">School logo</p>
                <p className="mt-1 font-display text-[20px] font-bold">{school.name}</p>
                <p className="text-[13.5px] capitalize text-muted">{school.school_type}</p>
              </div>
            </div>
            <form onSubmit={handleLogoUpload} className="flex flex-wrap items-end gap-2.5">
              <div className="flex flex-col gap-1">
                <label htmlFor="logo-file" className={labelClass}>Replace logo</label>
                <input
                  id="logo-file"
                  type="file"
                  accept="image/*"
                  aria-label="Choose school logo image"
                  onChange={(e) => { setLogoFile(e.target.files?.[0] || null); resetError('settings.logo'); }}
                  className="text-sm"
                />
                {errors['settings.logo'] && <p className="text-[12.5px] font-semibold text-red">{errors['settings.logo']}</p>}
              </div>
              <Button type="submit" variant="red" size="sm">Upload</Button>
            </form>
          </div>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Parents</p>
          <Button size="sm" onClick={() => setShowParentForm(!showParentForm)} aria-expanded={showParentForm}>
            {showParentForm ? 'Cancel' : 'Add parent'}
          </Button>
        </div>
        {showParentForm && (
          <form onSubmit={handleAddParent} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
            <TextField id="sd-parent-name" label="Username" value={parentUsername} onChange={(e) => setParentUsername(e.target.value)} required />
            <TextField id="sd-parent-email" label="Email" type="email" value={parentEmail} onChange={(e) => setParentEmail(e.target.value)} required />
            <TextField id="sd-parent-password" label="Password" type="password" value={parentPassword} onChange={(e) => setParentPassword(e.target.value)} required />
            <SelectField
              id="sd-parent-child"
              label="Child (Student)"
              value={parentStudentId}
              onChange={(e) => setParentStudentId(e.target.value)}
              emptyOption="-- Select Child (Student) --"
              options={students.map((s) => ({ value: String(s.id), label: nameOf(s.username) }))}
            />
            <div className="flex gap-2.5">
              <Button type="submit" variant="red" size="sm">Save parent</Button>
              <Button type="button" size="sm" onClick={() => setShowParentForm(false)}>Cancel</Button>
            </div>
          </form>
        )}
        {!showParentForm && (
          <p className="text-[13.5px] text-muted">Create parent accounts and link them to a student.</p>
        )}
      </Card>

      <Drawer
        open={selectedStudent !== null}
        onClose={() => setSelectedStudent(null)}
        eyebrow="Student details"
      >
        {selectedStudent && (
          <div className="flex flex-col gap-[18px]">
            <div className="flex items-center gap-3.5">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-red font-display text-[22px] font-bold text-white">
                {initials(selectedStudent.username)}
              </span>
              <div className="min-w-0">
                <h2 className="text-[28px] capitalize">{nameOf(selectedStudent.username)}</h2>
                <p className="text-muted">Student at {school.name}</p>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                <span className="text-muted">Status</span>
                <span className="inline-block whitespace-nowrap rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold capitalize text-[#3a3733]">
                  {selectedStudent.status}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                <span className="text-muted">Admitted</span>
                <span className="font-semibold tabular-nums">{selectedStudent.admission_date || 'Not recorded'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                <span className="text-muted">Student ID</span>
                <span className="font-semibold tabular-nums">#{selectedStudent.id}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="red" onClick={() => setSelectedStudent(null)}>Close</Button>
            </div>
          </div>
        )}
      </Drawer>

      <Toast message={toast} />
    </div>
  );
}

interface SetupFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
}

function SetupField({ id, label, value, onChange, error, type = 'text', placeholder, required }: SetupFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        aria-invalid={!!error || undefined}
        className={`${inputClass} ${error ? 'border-red' : ''}`}
      />
      {error && <p className="text-[12.5px] font-semibold text-red">{error}</p>}
    </div>
  );
}

interface SetupPill {
  text: string;
  kind: 'neutral' | 'dark' | 'green';
}

const pillStyles: Record<SetupPill['kind'], string> = {
  neutral: 'bg-[#e9e5df] text-[#3a3733]',
  dark: 'bg-ink text-white',
  green: 'bg-[#e1f0e6] text-[#17603a]',
};

interface SetupListItem {
    href?: string;
  key: string;
  label: string;
  pills: SetupPill[];
  endpoint: string;
  name: string;
}

interface SetupListProps {
  items: SetupListItem[];
  pending: { key: string; endpoint: string; id: number; name: string } | null;
  onRequestDelete: (item: { key: string; endpoint: string; id: number; name: string }) => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  emptyText: string;
}

function SetupList({ items, pending, onRequestDelete, onCancelDelete, onConfirmDelete, emptyText }: SetupListProps) {
  if (items.length === 0 && !pending) {
    return (
      <EmptyState
        icon={Clock}
        title={emptyText}
        hint="Use the Add button above to create one."
      />
    );
  }
  return (
    <ul className="flex flex-col">
      {items.map((item) => {
        const confirming = pending?.key === item.key;
        return (
          <li key={item.key} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
                        {item.href ? (
              <Link
                to={item.href}
                className="inline-flex min-h-[44px] min-w-0 items-center gap-2 font-semibold transition-colors hover:text-red"
              >
                {item.label}
                <ArrowRight size={14} aria-hidden className="text-muted" />
              </Link>
            ) : (
              <span className="min-w-0 font-semibold">{item.label}</span>
            )}
            <span className="flex flex-wrap items-center gap-2">
              {item.pills.map((pill, i) => (
                <span
                  key={`${item.key}-${i}`}
                  className={`inline-block whitespace-nowrap rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold ${pillStyles[pill.kind]}`}
                >
                  {pill.text}
                </span>
              ))}
              {confirming ? (
                <span className="flex items-center gap-1.5">
                  <Button size="sm" variant="red" onClick={onConfirmDelete}>Confirm delete</Button>
                  <Button size="sm" onClick={onCancelDelete}>Cancel</Button>
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Delete ${item.name}`}
                  onClick={() => onRequestDelete({ key: item.key, endpoint: item.endpoint, id: Number(item.key), name: item.name })}
                  className="grid h-9 w-9 place-items-center rounded-btn border border-line text-muted transition-colors hover:border-red hover:text-red"
                >
                  <X size={16} strokeWidth={2} aria-hidden />
                </button>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default SchoolDetail;
