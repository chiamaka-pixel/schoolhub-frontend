import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { GraduationCap, BookOpen, School as SchoolIcon, PenTool } from 'lucide-react';
import apiClient from '../api/client';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!token) {
      setError('Missing or invalid reset link.');
      return;
    }

    try {
  await apiClient.post('/password_reset/confirm/', { token, password });
  setSuccess(true);
  setTimeout(() => navigate('/login'), 2500);
} catch (err: any) {
  console.error('Password reset error:', err.response?.data || err);
  setError('This reset link is invalid or has expired. Please request a new one.');
}
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[28rem] h-[28rem] bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40" />
      <div className="absolute top-[30%] right-[10%] w-72 h-72 bg-fuchsia-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40" />

      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage: 'radial-gradient(circle, #7c3aed 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <GraduationCap className="absolute top-16 left-[12%] text-purple-300 opacity-30" size={72} strokeWidth={1} />
      <BookOpen className="absolute bottom-24 left-[8%] text-indigo-300 opacity-25" size={56} strokeWidth={1} />
      <PenTool className="absolute top-24 right-[14%] text-fuchsia-300 opacity-25" size={48} strokeWidth={1} />
      <SchoolIcon className="absolute bottom-16 right-[10%] text-purple-300 opacity-30" size={64} strokeWidth={1} />

      <div className="relative z-10 w-full max-w-sm bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/60">
        <div className="flex justify-center mb-4">
          <div className="bg-purple-600 p-3 rounded-xl">
            <GraduationCap className="text-white" size={28} />
          </div>
        </div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-1 text-center">
          Reset Password
        </h2>
        <p className="text-sm text-gray-500 mb-6 text-center">
          Choose a new password for your account
        </p>

        {success ? (
          <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-3 text-center">
            Password changed successfully. Redirecting to login...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button
              type="submit"
              className="w-full bg-purple-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-purple-700 transition shadow-sm"
            >
              Reset Password
            </button>
          </form>
        )}

        <p className="text-center text-sm text-gray-500 mt-4">
          <Link to="/login" className="text-purple-600 hover:underline font-medium">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;