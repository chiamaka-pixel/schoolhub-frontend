import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

interface School {
  id: number;
  name: string;
  school_type: string;
}

function Dashboard() {
  const [schools, setSchools] = useState<School[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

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

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Dashboard</h2>
        <button onClick={handleLogout}>Log Out</button>
      </div>
      <Link to="/students">View Students →</Link>
      <Link to="/teachers">View Teachers →</Link>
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