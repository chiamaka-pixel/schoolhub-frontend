import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';

interface Teacher {
  id: number;
  user: number;
  username: string;
  school: number;
  department: string;
}

function Teachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const response = await apiClient.get('/teachers/');
        setTeachers(response.data);
      } catch (err) {
        setError('Could not load teachers.');
      }
    };

    fetchTeachers();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <Link to="/dashboard" className="text-gray-500 hover:text-blue-600 text-sm">
          ← Back to Dashboard
        </Link>
        <h2 className="text-2xl font-semibold text-gray-800 mt-2 mb-4">Teachers</h2>
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
        <ul className="divide-y divide-gray-200">
          {teachers.map((teacher) => (
            <li key={teacher.id} className="py-3 text-sm text-gray-700">
              {teacher.username} — Department:{' '}
              <span className="font-medium">{teacher.department || 'N/A'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Teachers;