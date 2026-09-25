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

  useEffect(() => {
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

    fetchData();
  }, [id]);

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

        <h3 className="text-lg font-medium text-gray-700 mb-2">
          Students ({students.length})
        </h3>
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