import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { School as SchoolIcon, Users, GraduationCap, ArrowRight } from 'lucide-react';
import apiClient from '../api/client';
import useCurrentUser from '../hooks/useCurrentUser';
import Announcements from '../components/Announcements';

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
    if (user?.role === 'teacher') navigate('/teacher-dashboard');
    if (user?.role === 'student') navigate('/student-dashboard');
    if (user?.role === 'parent') navigate('/parent-dashboard');
  }, [user]);

  if (loading) {
    return <p className="p-8 text-gray-500">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-semibold text-gray-800 mb-1">Dashboard</h2>
        <p className="text-sm text-gray-500 mb-6">
          Logged in as <span className="font-medium">{user?.username}</span>{' '}
          <span className="text-purple-600">({user?.role})</span>
        </p>

        {user?.role === 'school_admin' && user.school_id && (
          <Link
            to={`/schools/${user.school_id}`}
            className="group flex items-center justify-between bg-white p-5 rounded-2xl shadow-sm border border-purple-100 hover:shadow-md hover:border-purple-300 transition mb-8"
          >
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-2.5 rounded-xl">
                <SchoolIcon className="text-purple-600" size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Manage your school</p>
                <p className="text-base font-medium text-gray-800">{user.school_name}</p>
              </div>
            </div>
            <ArrowRight className="text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition" size={20} />
          </Link>
        )}

        {user?.role === 'super_admin' && (
          <>
            <div className="flex gap-4 mb-8">
              <Link
                to="/students"
                className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl shadow-sm border border-purple-100 text-sm font-medium text-gray-700 hover:border-purple-300 transition"
              >
                <Users size={16} className="text-purple-600" />
                All Students
              </Link>
              <Link
                to="/teachers"
                className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl shadow-sm border border-purple-100 text-sm font-medium text-gray-700 hover:border-purple-300 transition"
              >
                <GraduationCap size={16} className="text-purple-600" />
                All Teachers
              </Link>
            </div>

            {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
              All Schools
            </h3>
            <div className="space-y-3">
              {schools.map((school) => (
                <Link
                  key={school.id}
                  to={`/schools/${school.id}`}
                  className="group flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-purple-100 hover:shadow-md hover:border-purple-300 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-purple-100 p-2 rounded-lg">
                      <SchoolIcon className="text-purple-600" size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{school.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{school.school_type}</p>
                    </div>
                  </div>
                  <ArrowRight className="text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition" size={18} />
                </Link>
              ))}
            </div>

            <div className="mt-8">
              <Announcements />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;