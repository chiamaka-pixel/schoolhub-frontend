import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../api/client';

interface School {
  id: number;
  name: string;
  school_type: string;
  address: string;
  phone: string;
  email: string;
}

interface Student {
  id: number;
  status: string;
}

interface Teacher {
  id: number;
  department: string;
}

function SchoolDetail() {
  const { id } = useParams();
  const [school, setSchool] = useState<School | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [error, setError] = useState('');

  const [showStudentForm, setShowStudentForm] = useState(false);
  const [studentUsername, setStudentUsername] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentGender, setStudentGender] = useState('');
  const [studentFormError, setStudentFormError] = useState('');

  const [showTeacherForm, setShowTeacherForm] = useState(false);
  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherDepartment, setTeacherDepartment] = useState('');
  const [teacherFormError, setTeacherFormError] = useState('');

  const fetchData = async () => {
    try {
      const schoolResponse = await apiClient.get(`/schools/${id}/`);
      setSchool(schoolResponse.data);

      const studentsResponse = await apiClient.get('/students/');
      setStudents(
        studentsResponse.data.filter((s: any) => s.school === Number(id))
      );

      const teachersResponse = await apiClient.get('/teachers/');
      setTeachers(
        teachersResponse.data.filter((t: any) => t.school === Number(id))
      );
    } catch (err) {
      setError('Could not load school details.');
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentFormError('');
    try {
      await apiClient.post('/create-student/', {
        username: studentUsername,
        email: studentEmail,
        password: studentPassword,
        gender: studentGender,
      });
      setStudentUsername('');
      setStudentEmail('');
      setStudentPassword('');
      setStudentGender('');
      setShowStudentForm(false);
      fetchData();
    } catch (err) {
      setStudentFormError('Could not add student. Check the details and try again.');
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherFormError('');
    try {
      await apiClient.post('/create-teacher/', {
        username: teacherUsername,
        email: teacherEmail,
        password: teacherPassword,
        department: teacherDepartment,
      });
      setTeacherUsername('');
      setTeacherEmail('');
      setTeacherPassword('');
      setTeacherDepartment('');
      setShowTeacherForm(false);
      fetchData();
    } catch (err) {
      setTeacherFormError('Could not add teacher. Check the details and try again.');
    }
  };

  if (error) {
    return <p className="text-red-600 p-8">{error}</p>;
  }

  if (!school) {
    return <p className="p-8">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <Link to="/dashboard" className="text-gray-500 hover:text-blue-600 text-sm">
          ← Back to Dashboard
        </Link>
        <h2 className="text-2xl font-semibold text-gray-800 mt-2 mb-1">
          {school.name}
        </h2>
        <p className="text-sm text-gray-500 mb-6">{school.school_type}</p>

        {/* STUDENTS SECTION */}
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium text-gray-700">
            Students ({students.length})
          </h3>
          <button
            onClick={() => setShowStudentForm(!showStudentForm)}
            className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-700 transition"
          >
            {showStudentForm ? 'Cancel' : '+ Add Student'}
          </button>
        </div>

        {showStudentForm && (
          <form
            onSubmit={handleAddStudent}
            className="bg-gray-50 border border-gray-200 rounded-md p-4 mb-4 space-y-3"
          >
            <input
              type="text"
              placeholder="Username"
              value={studentUsername}
              onChange={(e) => setStudentUsername(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <input
              type="password"
              placeholder="Password"
              value={studentPassword}
              onChange={(e) => setStudentPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <select
              value={studentGender}
              onChange={(e) => setStudentGender(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">-- Select Gender --</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {studentFormError && (
              <p className="text-red-600 text-sm">{studentFormError}</p>
            )}
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition"
            >
              Save Student
            </button>
          </form>
        )}

        <ul className="divide-y divide-gray-200 mb-8">
          {students.map((student) => (
            <li key={student.id} className="py-3 text-sm text-gray-700">
              Student #{student.id} — {student.status}
            </li>
          ))}
        </ul>

        {/* TEACHERS SECTION */}
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium text-gray-700">
            Teachers ({teachers.length})
          </h3>
          <button
            onClick={() => setShowTeacherForm(!showTeacherForm)}
            className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-700 transition"
          >
            {showTeacherForm ? 'Cancel' : '+ Add Teacher'}
          </button>
        </div>

        {showTeacherForm && (
          <form
            onSubmit={handleAddTeacher}
            className="bg-gray-50 border border-gray-200 rounded-md p-4 mb-4 space-y-3"
          >
            <input
              type="text"
              placeholder="Username"
              value={teacherUsername}
              onChange={(e) => setTeacherUsername(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email"
              value={teacherEmail}
              onChange={(e) => setTeacherEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <input
              type="password"
              placeholder="Password"
              value={teacherPassword}
              onChange={(e) => setTeacherPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Department"
              value={teacherDepartment}
              onChange={(e) => setTeacherDepartment(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            {teacherFormError && (
              <p className="text-red-600 text-sm">{teacherFormError}</p>
            )}
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition"
            >
              Save Teacher
            </button>
          </form>
        )}

        <ul className="divide-y divide-gray-200">
          {teachers.map((teacher) => (
            <li key={teacher.id} className="py-3 text-sm text-gray-700">
              Teacher #{teacher.id} — {teacher.department || 'N/A'}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}


export default SchoolDetail;