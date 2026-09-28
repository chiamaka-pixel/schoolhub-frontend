import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';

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

function TeacherDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);

  const [attStudent, setAttStudent] = useState('');
  const [attClass, setAttClass] = useState('');
  const [attDate, setAttDate] = useState('');
  const [attStatus, setAttStatus] = useState('present');
  const [attMessage, setAttMessage] = useState('');

  const [resStudent, setResStudent] = useState('');
  const [resSubject, setResSubject] = useState('');
  const [resTerm, setResTerm] = useState('');
  const [resCA, setResCA] = useState('');
  const [resExam, setResExam] = useState('');
  const [resMessage, setResMessage] = useState('');

  useEffect(() => {
    const loadData = async () => {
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
    };
    loadData();
  }, []);

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttMessage('');
    try {
      await apiClient.post('/attendance/', {
        student: Number(attStudent),
        class_assigned: Number(attClass),
        date: attDate,
        status: attStatus,
      });
      setAttMessage('Attendance recorded successfully.');
      setAttStudent('');
      setAttClass('');
      setAttDate('');
    } catch (err) {
      setAttMessage('Could not record attendance. Check the details.');
    }
  };

  const handleEnterResult = async (e: React.FormEvent) => {
    e.preventDefault();
    setResMessage('');
    try {
      await apiClient.post('/results/', {
        student: Number(resStudent),
        subject: Number(resSubject),
        term: Number(resTerm),
        ca_score: Number(resCA),
        exam_score: Number(resExam),
      });
      setResMessage('Result saved successfully.');
      setResStudent('');
      setResSubject('');
      setResTerm('');
      setResCA('');
      setResExam('');
    } catch (err) {
      setResMessage('Could not save result. Check the details.');
    }
  };

  const fieldClass =
    'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition';

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-8">
      <div className="max-w-2xl mx-auto">
                 <PageHeader title="Teacher Dashboard" />        
                 
                 <Card>
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-medium text-gray-700 mb-3">Mark Attendance</h3>
              <form onSubmit={handleMarkAttendance} className="space-y-3">
                <select
                  value={attStudent}
                  onChange={(e) => setAttStudent(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">-- Select Student --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.username}
                    </option>
                  ))}
                </select>
                <select
                  value={attClass}
                  onChange={(e) => setAttClass(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">-- Select Class --</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className={fieldClass}
                />
                <select
                  value={attStatus}
                  onChange={(e) => setAttStatus(e.target.value)}
                  className={fieldClass}
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="excused">Excused</option>
                </select>
                {attMessage && <p className="text-sm text-gray-600">{attMessage}</p>}
                <button
                  type="submit"
                  className="bg-violet-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-violet-700 transition"
                >
                  Save Attendance
                </button>
              </form>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-700 mb-3">Enter Result</h3>
              <form onSubmit={handleEnterResult} className="space-y-3">
                <select
                  value={resStudent}
                  onChange={(e) => setResStudent(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">-- Select Student --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.username}
                    </option>
                  ))}
                </select>
                <select
                  value={resSubject}
                  onChange={(e) => setResSubject(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">-- Select Subject --</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={resTerm}
                  onChange={(e) => setResTerm(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">-- Select Term --</option>
                  {terms.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="CA Score"
                  value={resCA}
                  onChange={(e) => setResCA(e.target.value)}
                  className={fieldClass}
                />
                <input
                  type="number"
                  placeholder="Exam Score"
                  value={resExam}
                  onChange={(e) => setResExam(e.target.value)}
                  className={fieldClass}
                />
                {resMessage && <p className="text-sm text-gray-600">{resMessage}</p>}
                <button
                  type="submit"
                  className="bg-violet-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-violet-700 transition"
                >
                  Save Result
                </button>
              </form>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default TeacherDashboard;