import { useEffect, useState } from 'react';
import apiClient from '../api/client';

interface School {
  id: number;
  name: string;
  school_type: string;
}

function Dashboard() {
  const [schools, setSchools] = useState<School[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await apiClient.get('/schools/');
        setSchools(response.data);
      } catch (err) {
        setError('Could not load schools. Are you logged in?');
      }
    };

    fetchSchools();
  }, []);

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto' }}>
      <h2>Dashboard</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h3>Schools</h3>
      <ul>
        {schools.map((school) => (
          <li key={school.id}>
            {school.name} — {school.school_type}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Dashboard;