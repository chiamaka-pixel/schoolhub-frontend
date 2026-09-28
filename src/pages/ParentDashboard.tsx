import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';

interface Student {
  id: number;
  status: string;
  username: string;
}

interface Result {
  id: number;
  student: number;
  student_username: string;
  subject: number;
  subject_name: string;
  term: number;
  ca_score: string;
  exam_score: string;
  total_score: string;
}

interface Attendance {
  id: number;
  student: number;
  student_username: string;
  date: string;
  status: string;
}

function ParentDashboard() {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-8">
      <div className="max-w-2xl mx-auto">
        <PageHeader title="Parent Dashboard" />
        <Card>
          <div className="space-y-8">
            {error && <p className="text-red-600 text-sm">{error}</p>}

            <div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">My Children</h3>
              {children.length === 0 && (
                <p className="text-sm text-gray-500">No linked children found.</p>
              )}
              <ul className="divide-y divide-gray-100">
                {children.map((child) => (
                  <li key={child.id} className="py-3 text-sm text-gray-700">
                    {child.username} — Status: {child.status}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">Results</h3>
              {results.length === 0 && (
                <p className="text-sm text-gray-500">No results yet.</p>
              )}
              <ul className="divide-y divide-gray-100">
                {results.map((r) => (
                  <li key={r.id} className="py-3 text-sm text-gray-700">
                    {r.student_username} — {r.subject_name} — Total:{' '}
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
              <ul className="divide-y divide-gray-100">
                {attendance.map((a) => (
                  <li key={a.id} className="py-3 text-sm text-gray-700">
                    {a.student_username} — {a.date} —{' '}
                    <span className="font-medium">{a.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default ParentDashboard;