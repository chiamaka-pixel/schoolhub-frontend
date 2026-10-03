import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import apiClient from '../api/client';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import Announcements from '../components/Announcements';

interface School {
  id: number;
  name: string;
  school_type: string;
  logo: string | null;
}
interface Student {
  id: number;
  status: string;
  username: string;
}
interface Teacher {
  id: number;
  department: string;
  username: string;
}
interface AcademicLevel {
  id: number;
  name: string;
  order: number;
}
interface AcademicSession {
  id: number;
  name: string;
}
interface Term {
  id: number;
  name: string;
  session: number;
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

function SchoolDetail() {
  const { id } = useParams();
  const [school, setSchool] = useState<School | null>(null);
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
  const [showLevelForm, setShowLevelForm] = useState(false);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [showTermForm, setShowTermForm] = useState(false);
  const [showClassForm, setShowClassForm] = useState(false);
  const [showSubjectForm, setShowSubjectForm] = useState(false);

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

  const [formMessage, setFormMessage] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoMessage, setLogoMessage] = useState('');

  const fetchData = async () => {
    try {
      const [
        schoolRes, studentsRes, teachersRes,
        levelsRes, sessionsRes, termsRes, classesRes, subjectsRes,
      ] = await Promise.all([
        apiClient.get(`/schools/${id}/`),
        apiClient.get('/students/'),
        apiClient.get('/teachers/'),
        apiClient.get('/levels/'),
        apiClient.get('/sessions/'),
        apiClient.get('/terms/'),
        apiClient.get('/classes/'),
        apiClient.get('/subjects/'),
      ]);
      setSchool(schoolRes.data);
      setStudents(studentsRes.data.filter((s: any) => s.school === Number(id)));
      setTeachers(teachersRes.data.filter((t: any) => t.school === Number(id)));

      const schoolLevels = levelsRes.data.filter((l: any) => l.school === Number(id));
      const schoolSessions = sessionsRes.data.filter((s: any) => s.school === Number(id));
      const schoolSessionIds = schoolSessions.map((s: any) => s.id);
      const schoolTerms = termsRes.data.filter((t: any) => schoolSessionIds.includes(t.session));
      const schoolClasses = classesRes.data.filter((c: any) => c.school === Number(id));
      const schoolSubjects = subjectsRes.data.filter((s: any) => s.school === Number(id));

      setLevels(schoolLevels);
      setSessions(schoolSessions);
      setTerms(schoolTerms);
      setClasses(schoolClasses);
      setSubjects(schoolSubjects);
    } catch (err) {
      setError('Could not load school details.');
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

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
      fetchData();
    } catch (err) {
      setFormMessage('Could not add student.');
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
      fetchData();
    } catch (err) {
      setFormMessage('Could not add teacher.');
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
      setFormMessage('Parent created and linked successfully.');
    } catch (err) {
      setFormMessage('Could not add parent. Check the student ID and try again.');
    }
  };

  const handleAddLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/levels/', {
        name: levelName,
        order: Number(levelOrder),
        school_id: Number(id),
      });
      setLevelName(''); setLevelOrder('');
      setShowLevelForm(false);
      fetchData();
    } catch (err) {
      setFormMessage('Could not add level.');
    }
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/sessions/', {
        name: sessionName,
        school_id: Number(id),
      });
      setSessionName('');
      setShowSessionForm(false);
      fetchData();
    } catch (err) {
      setFormMessage('Could not add session.');
    }
  };

  const handleAddTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/terms/', {
        name: termName,
        session: Number(termSession),
        school_id: Number(id),
      });
      setTermName(''); setTermSession('');
      setShowTermForm(false);
      fetchData();
    } catch (err) {
      setFormMessage('Could not add term.');
    }
  };

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/classes/', {
        name: className,
        level: Number(classLevel),
        school_id: Number(id),
      });
      setClassName(''); setClassLevel('');
      setShowClassForm(false);
      fetchData();
    } catch (err) {
      setFormMessage('Could not add class.');
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/subjects/', {
        name: subjectName,
        code: subjectCode,
        school_id: Number(id),
      });
      setSubjectName(''); setSubjectCode('');
      setShowSubjectForm(false);
      fetchData();
    } catch (err) {
      setFormMessage('Could not add subject.');
    }
  };

  const handleLogoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoFile) {
      setLogoMessage('Please choose an image first.');
      return;
    }
    setLogoMessage('');

    const formData = new FormData();
    formData.append('logo', logoFile);

    try {
      await apiClient.patch(`/schools/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setLogoMessage('Logo uploaded successfully.');
      setLogoFile(null);
      fetchData();
    } catch (err) {
      setLogoMessage('Could not upload logo.');
    }
  };

  if (error) return <p className="text-red-600 p-8">{error}</p>;
  if (!school) return <p className="p-8">Loading...</p>;

  const fieldClass =
    'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition';

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-8">
      <div className="max-w-2xl mx-auto">
        <PageHeader title={school.name} subtitle={school.school_type} backTo="/dashboard" />

        <Card className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-2">School Logo</h3>
          {school.logo && (
            <img src={school.logo} alt="Current logo" className="w-16 h-16 rounded-lg object-cover mb-3" />
          )}
          <form onSubmit={handleLogoUpload} className="flex items-center gap-3">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              className="text-sm"
            />
            <button
              type="submit"
              className="bg-violet-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-violet-700 transition"
            >
              Upload
            </button>
          </form>
          {logoMessage && <p className="text-sm text-gray-600 mt-2">{logoMessage}</p>}
        </Card>

        <Card className="mb-6">
          <Announcements schoolId={Number(id)} canPost />
        </Card>

        <Card>
          {formMessage && <p className="text-red-600 text-sm mb-4">{formMessage}</p>}

          <SectionHeader title={`Levels (${levels.length})`} show={showLevelForm} toggle={() => setShowLevelForm(!showLevelForm)} />
          {showLevelForm && (
            <form onSubmit={handleAddLevel} className="bg-gray-50 border rounded-md p-4 mb-4 space-y-3">
              <input placeholder="Level name (e.g. SS 2)" value={levelName} onChange={(e) => setLevelName(e.target.value)} className={fieldClass} />
              <input type="number" placeholder="Order (e.g. 1)" value={levelOrder} onChange={(e) => setLevelOrder(e.target.value)} className={fieldClass} />
              <SaveButton label="Save Level" />
            </form>
          )}
          <SimpleList items={levels.map((l) => `${l.name} (order ${l.order})`)} />

          <SectionHeader title={`Sessions (${sessions.length})`} show={showSessionForm} toggle={() => setShowSessionForm(!showSessionForm)} />
          {showSessionForm && (
            <form onSubmit={handleAddSession} className="bg-gray-50 border rounded-md p-4 mb-4 space-y-3">
              <input placeholder="Session name (e.g. 2026/2027)" value={sessionName} onChange={(e) => setSessionName(e.target.value)} className={fieldClass} />
              <SaveButton label="Save Session" />
            </form>
          )}
          <SimpleList items={sessions.map((s) => s.name)} />

          <SectionHeader title={`Terms (${terms.length})`} show={showTermForm} toggle={() => setShowTermForm(!showTermForm)} />
          {showTermForm && (
            <form onSubmit={handleAddTerm} className="bg-gray-50 border rounded-md p-4 mb-4 space-y-3">
              <input placeholder="Term name (e.g. First Term)" value={termName} onChange={(e) => setTermName(e.target.value)} className={fieldClass} />
              <select value={termSession} onChange={(e) => setTermSession(e.target.value)} className={fieldClass}>
                <option value="">-- Select Session --</option>
                {sessions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <SaveButton label="Save Term" />
            </form>
          )}
          <SimpleList items={terms.map((t) => t.name)} />

          <SectionHeader title={`Classes (${classes.length})`} show={showClassForm} toggle={() => setShowClassForm(!showClassForm)} />
          {showClassForm && (
            <form onSubmit={handleAddClass} className="bg-gray-50 border rounded-md p-4 mb-4 space-y-3">
              <input placeholder="Class name (e.g. SS 2 Gold)" value={className} onChange={(e) => setClassName(e.target.value)} className={fieldClass} />
              <select value={classLevel} onChange={(e) => setClassLevel(e.target.value)} className={fieldClass}>
                <option value="">-- Select Level --</option>
                {levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <SaveButton label="Save Class" />
            </form>
          )}
          <SimpleList items={classes.map((c) => c.name)} />

          <SectionHeader title={`Subjects (${subjects.length})`} show={showSubjectForm} toggle={() => setShowSubjectForm(!showSubjectForm)} />
          {showSubjectForm && (
            <form onSubmit={handleAddSubject} className="bg-gray-50 border rounded-md p-4 mb-4 space-y-3">
              <input placeholder="Subject name" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} className={fieldClass} />
              <input placeholder="Subject code" value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} className={fieldClass} />
              <SaveButton label="Save Subject" />
            </form>
          )}
          <SimpleList items={subjects.map((s) => `${s.name} (${s.code})`)} />

          <SectionHeader title={`Students (${students.length})`} show={showStudentForm} toggle={() => setShowStudentForm(!showStudentForm)} />
          {showStudentForm && (
            <form onSubmit={handleAddStudent} className="bg-gray-50 border rounded-md p-4 mb-4 space-y-3">
              <input placeholder="Username" value={studentUsername} onChange={(e) => setStudentUsername(e.target.value)} className={fieldClass} />
              <input type="email" placeholder="Email" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} className={fieldClass} />
              <input type="password" placeholder="Password" value={studentPassword} onChange={(e) => setStudentPassword(e.target.value)} className={fieldClass} />
              <select value={studentGender} onChange={(e) => setStudentGender(e.target.value)} className={fieldClass}>
                <option value="">-- Select Gender --</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
              <SaveButton label="Save Student" />
            </form>
          )}
          <SimpleList items={students.map((s) => `${s.username} — ${s.status}`)} />

          <SectionHeader title={`Teachers (${teachers.length})`} show={showTeacherForm} toggle={() => setShowTeacherForm(!showTeacherForm)} />
          {showTeacherForm && (
            <form onSubmit={handleAddTeacher} className="bg-gray-50 border rounded-md p-4 mb-4 space-y-3">
              <input placeholder="Username" value={teacherUsername} onChange={(e) => setTeacherUsername(e.target.value)} className={fieldClass} />
              <input type="email" placeholder="Email" value={teacherEmail} onChange={(e) => setTeacherEmail(e.target.value)} className={fieldClass} />
              <input type="password" placeholder="Password" value={teacherPassword} onChange={(e) => setTeacherPassword(e.target.value)} className={fieldClass} />
              <input placeholder="Department" value={teacherDepartment} onChange={(e) => setTeacherDepartment(e.target.value)} className={fieldClass} />
              <SaveButton label="Save Teacher" />
            </form>
          )}
          <SimpleList items={teachers.map((t) => `${t.username} — ${t.department || 'N/A'}`)} />

          <SectionHeader title="Parents" show={showParentForm} toggle={() => setShowParentForm(!showParentForm)} />
          {showParentForm && (
            <form onSubmit={handleAddParent} className="bg-gray-50 border rounded-md p-4 mb-4 space-y-3">
              <input placeholder="Username" value={parentUsername} onChange={(e) => setParentUsername(e.target.value)} className={fieldClass} />
              <input type="email" placeholder="Email" value={parentEmail} onChange={(e) => setParentEmail(e.target.value)} className={fieldClass} />
              <input type="password" placeholder="Password" value={parentPassword} onChange={(e) => setParentPassword(e.target.value)} className={fieldClass} />
              <select value={parentStudentId} onChange={(e) => setParentStudentId(e.target.value)} className={fieldClass}>
                <option value="">-- Select Child (Student) --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.username}</option>
                ))}
              </select>
              <SaveButton label="Save Parent" />
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}

function SectionHeader({ title, show, toggle }: { title: string; show: boolean; toggle: () => void }) {
  return (
    <div className="flex justify-between items-center mb-2 mt-6">
      <h3 className="text-lg font-medium text-gray-700">{title}</h3>
      <button onClick={toggle} className="bg-violet-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-violet-700 transition">
        {show ? 'Cancel' : '+ Add'}
      </button>
    </div>
  );
}

function SaveButton({ label }: { label: string }) {
  return (
    <button type="submit" className="bg-violet-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-violet-700 transition">
      {label}
    </button>
  );
}

function SimpleList({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="text-sm text-gray-500 mb-2">None yet.</p>;
  return (
    <ul className="divide-y divide-gray-100 mb-2">
      {items.map((item, i) => (
        <li key={i} className="py-2 text-sm text-gray-700">{item}</li>
      ))}
    </ul>
  );
}

export default SchoolDetail;