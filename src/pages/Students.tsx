import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';

interface Student {
  id: number;
  user: number;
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
    <div style={{ maxWidth: '500px', margin: '50px auto' }}>
      <Link to="/dashboard">← Back to Dashboard</Link>
      <h2>Students</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul>
        {students.map((student) => (
          <li key={student.id}>
            Student #{student.id} — Status: {student.status}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Students;