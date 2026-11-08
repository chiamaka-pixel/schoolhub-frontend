import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../api/client';
import AuthSplit from '../components/AuthSplit';
import { PasswordField } from '../components/Controls';
import Button from '../components/Button';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await apiClient.post('/login/', { username, password });
      localStorage.setItem('authToken', response.data.token);
      navigate('/dashboard');
    } catch (err : any) {
      if (err.response && err.response.status === 429) {
        setError(err.response.data.detail);
      } else if (err.response && err.response.status === 400) {
        setError('Invalid username or password.');
      } else {
        setError('Something went wrong. Please try again.');
      }
      setShaking(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplit>
      <h1 className="text-[28px]">Welcome back</h1>
      <p className="mt-1 mb-6 text-[13.5px] text-muted">Sign in to manage your school.</p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`flex flex-col gap-4 ${shaking ? 'animate-shake' : ''}`}
        onAnimationEnd={() => setShaking(false)}
      >
        <div className="flex flex-col">
          <label htmlFor="login-username" className="mb-1.5 block text-[13px] font-semibold">Username</label>
          <input
            id="login-username"
            type="text"
            autoComplete="username"
            autoFocus
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? 'login-error' : undefined}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={`min-h-[44px] w-full rounded-btn border bg-white px-3.5 text-[15px] transition-colors duration-150 hover:border-[#c9c4be] ${error ? 'border-red text-red' : 'border-line'}`}
            required
          />
        </div>
        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? 'login-error' : undefined}
          className={error ? 'border-red text-red' : ''}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <p id="login-error" role="alert" aria-live="polite" className={error ? 'text-[13px] font-medium text-red' : 'hidden'}>
          {error || ' '}
        </p>
        <Button type="submit" variant="red" loading={submitting}>
          {submitting ? 'Signing in...' : 'Log In'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link to="/forgot-password" className="font-medium text-red transition-colors duration-150 underline">
          Forgot password?
        </Link>
      </p>

      <p className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
        New school?{' '}
        <Link to="/register-school" className="font-semibold text-red transition-colors duration-150 hover:underline">
          Register here
        </Link>
      </p>
    </AuthSplit>
  );
}

export default Login;
