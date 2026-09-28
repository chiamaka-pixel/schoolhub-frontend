import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';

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
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-8">
      <div className="max-w-2xl mx-auto">
        <PageHeader title="Teachers" backTo="/dashboard" />
        <Card>
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
          <ul className="divide-y divide-gray-100">
            {teachers.map((teacher) => (
              <li key={teacher.id} className="py-3 text-sm text-gray-700 flex justify-between">
                <span className="font-medium">{teacher.username}</span>
                <span className="text-gray-500">{teacher.department || 'N/A'}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default Teachers;