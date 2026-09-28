import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';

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
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-8">
      <div className="max-w-2xl mx-auto">
        <PageHeader title="Students" backTo="/dashboard" />
        <Card>
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
          <ul className="divide-y divide-gray-100">
            {students.map((student) => (
              <li key={student.id} className="py-3 text-sm text-gray-700 flex justify-between">
                <span className="font-medium">{student.username}</span>
                <span className="text-gray-500 capitalize">{student.status}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default Students;