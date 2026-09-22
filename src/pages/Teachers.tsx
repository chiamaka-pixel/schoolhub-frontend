import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';

interface Teacher {
  id: number;
  user: number;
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
    <div style={{ maxWidth: '500px', margin: '50px auto' }}>
      <Link to="/dashboard">← Back to Dashboard</Link>
      <h2>Teachers</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul>
        {teachers.map((teacher) => (
          <li key={teacher.id}>
            Teacher #{teacher.id} — Department: {teacher.department || 'N/A'}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Teachers;