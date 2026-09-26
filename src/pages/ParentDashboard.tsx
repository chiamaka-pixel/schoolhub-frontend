import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

interface Student {
  id: number;
  status: string;
}

interface Result {
  id: number;
  student: number;
  subject: number;
  term: number;
  ca_score: string;
  exam_score: string;
  total_score: string;
}

interface Attendance {
  id: number;
  student: number;
  date: string;
  status: string;
}

function ParentDashboard() {
  const navigate = useNavigate();
  const [children, setChildren] = useState<Student[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [childrenRes, resultsRes, attendanceRes] = await Promise.all([
          apiClient.get('/students/'),
          apiClient.get('/results/'),
          apiClient.get('/attendance/'),
        ]);
        setChildren(childrenRes.data);
        setResults(resultsRes.data);
        setAttendance(attendanceRes.data);
      } catch (err) {
        setError('Could not load your data.');
      }
    };
    loadData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md space-y-8">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold text-gray-800">Parent Dashboard</h2>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-600 transition"
          >
            Log Out
          </button>
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-2">My Children</h3>
          {children.length === 0 && (
            <p className="text-sm text-gray-500">No linked children found.</p>
          )}
          <ul className="divide-y divide-gray-200">
            {children.map((child) => (
              <li key={child.id} className="py-3 text-sm text-gray-700">
                Student #{child.id} — Status: {child.status}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-2">Results</h3>
          {results.length === 0 && (
            <p className="text-sm text-gray-500">No results yet.</p>
          )}
          <ul className="divide-y divide-gray-200">
            {results.map((r) => (
              <li key={r.id} className="py-3 text-sm text-gray-700">
                Student #{r.student} — Subject #{r.subject} — Total:{' '}
                <span className="font-medium">{r.total_score}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-2">Attendance</h3>
          {attendance.length === 0 && (
            <p className="text-sm text-gray-500">No attendance records yet.</p>
          )}
          <ul className="divide-y divide-gray-200">
            {attendance.map((a) => (
              <li key={a.id} className="py-3 text-sm text-gray-700">
                Student #{a.student} — {a.date} —{' '}
                <span className="font-medium">{a.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ParentDashboard;