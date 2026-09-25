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

function SchoolDetail() {
  const { id } = useParams();
  const [school, setSchool] = useState<School | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('');
  const [formError, setFormError] = useState('');

  const fetchData = async () => {
    try {
      const schoolResponse = await apiClient.get(`/schools/${id}/`);
      setSchool(schoolResponse.data);

      const studentsResponse = await apiClient.get('/students/');
      const schoolStudents = studentsResponse.data.filter(
        (s: any) => s.school === Number(id)
      );
      setStudents(schoolStudents);
    } catch (err) {
      setError('Could not load school details.');
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    try {
      await apiClient.post('/create-student/', {
        username,
        email,
        password,
        gender,
      });

      setUsername('');
      setEmail('');
      setPassword('');
      setGender('');
      setShowForm(false);

      fetchData();
    } catch (err) {
      setFormError('Could not add student. Check the details and try again.');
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

        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium text-gray-700">
            Students ({students.length})
          </h3>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-700 transition"
          >
            {showForm ? 'Cancel' : '+ Add Student'}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleAddStudent}
            className="bg-gray-50 border border-gray-200 rounded-md p-4 mb-4 space-y-3"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="">-- Select --</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            {formError && <p className="text-red-600 text-sm">{formError}</p>}
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition"
            >
              Save Student
            </button>
          </form>
        )}

        <ul className="divide-y divide-gray-200">
          {students.map((student) => (
            <li key={student.id} className="py-3 text-sm text-gray-700">
              Student #{student.id} — {student.status}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default SchoolDetail;