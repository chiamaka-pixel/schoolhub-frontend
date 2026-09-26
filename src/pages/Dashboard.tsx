import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../api/client';
import useCurrentUser from '../hooks/useCurrentUser';

interface School {
  id: number;
  name: string;
  school_type: string;
}

function Dashboard() {
  const [schools, setSchools] = useState<School[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user, loading } = useCurrentUser();

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await apiClient.get('/schools/');
        setSchools(response.data);
      } catch (err) {
        setError('Could not load schools.');
      }
    };

    fetchSchools();
  }, []);

  useEffect(() => {
    if (user?.role === 'teacher') {
      navigate('/teacher-dashboard');
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  if (loading) {
    return <p className="p-8">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-2xl font-semibold text-gray-800">Dashboard</h2>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-600 transition"
          >
            Log Out
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Logged in as {user?.username} ({user?.role})
        </p>

        {user?.role === 'school_admin' && user.school_id && (
          <div className="mb-6">
            <Link
              to={`/schools/${user.school_id}`}
              className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition"
            >
              Manage {user.school_name} →
            </Link>
          </div>
        )}

        {user?.role === 'super_admin' && (
          <>
            <div className="flex gap-4 mb-6">
              <Link
                to="/students"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                View All Students →
              </Link>
              <Link
                to="/teachers"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                View All Teachers →
              </Link>
            </div>

            {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

            <h3 className="text-lg font-medium text-gray-700 mb-2">
              All Schools
            </h3>
            <ul className="divide-y divide-gray-200">
              {schools.map((school) => (
                <li key={school.id} className="py-3 text-sm text-gray-700">
                  <Link
                    to={`/schools/${school.id}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {school.name}
                  </Link>{' '}
                  — {school.school_type}
                </li>
              ))}
            </ul>
          </>
        )}

        {user?.role === 'student' && (
          <p className="text-gray-600 text-sm">
            Your dedicated dashboard is coming soon.
          </p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;