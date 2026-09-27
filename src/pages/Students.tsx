import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';

interface Student {
  id: number;
  user: number;
  username: string;
  status: string;
  admission_date: string | null;
}

function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await apiClient.get('/students/');
        setStudents(response.data);
      } catch (err) {
        setError('Could not load students.');
      }
    };

    fetchStudents();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <Link to="/dashboard" className="text-gray-500 hover:text-blue-600 text-sm">
          ← Back to Dashboard
        </Link>
        <h2 className="text-2xl font-semibold text-gray-800 mt-2 mb-4">Students</h2>
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
        <ul className="divide-y divide-gray-200">
          {students.map((student) => (
            <li key={student.id} className="py-3 text-sm text-gray-700">
              {student.username} — Status:{' '}
              <span className="font-medium">{student.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Students;