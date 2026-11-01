import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import apiClient from '../api/client';
import AuthSplit from '../components/AuthSplit';
import { PasswordField } from '../components/Controls';
import Button from '../components/Button';

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email as string | undefined;

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [shaking, setShaking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (code.length !== 6) {
      setError('Enter the 6-digit code from your email.');
      setShaking(true);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setShaking(true);
      return;
    }

    setSubmitting(true);

    try {
      await apiClient.post('/password_reset/confirm/', { token: code, password });
      setDone(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: any) {
      const status = err.response?.status;
      if (status === 404) {
        setError('That code is wrong or has expired.');
      } else if (status === 400) {
        setError(err.response.data.password?.join(' ') || 'Invalid password.');
      } else if (status === 429) {
        setError('Too many attempts. Please wait a while and try again.');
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
      <span className="grid h-[38px] w-[38px] place-items-center rounded-btn bg-ink text-white">
        <KeyRound size={18} strokeWidth={1.8} aria-hidden />
      </span>
      <h1 className="mt-4 text-[28px]">Reset password</h1>
      <p className="mt-1 mb-6 text-[13.5px] text-muted">
        {email
          ? `Enter the 6-digit code we sent to ${email}, then choose a new password.`
          : 'Enter your 6-digit code and new password.'}
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`flex flex-col gap-4 ${shaking ? 'animate-shake' : ''}`}
        onAnimationEnd={() => setShaking(false)}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rp-code" className="text-[13px] font-medium text-ink">
            6-digit code
          </label>
          <input
            id="rp-code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className={`min-h-[44px] w-full rounded-btn border bg-white px-3.5 text-[15px] tracking-[0.3em] transition-colors duration-150 hover:border-[#c9c4be] focus:border-red ${error ? 'border-red' : 'border-line'}`}
            required
          />
        </div>

        <PasswordField
          id="rp-password"
          label="New password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? 'rp-error' : undefined}
          required
        />
        <PasswordField
          id="rp-confirm"
          label="Confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? 'rp-error' : undefined}
          required
        />

        <p id="rp-error" role="alert" aria-live="polite" className={error ? 'text-[13px] font-medium text-red' : 'hidden'}>
          {error || ' '}
        </p>
        {done && (
          <p role="status" className="text-[13px] font-medium text-ink">
            Password changed. Taking you to the login page...
          </p>
        )}

        <Button type="submit" variant="red" loading={submitting} disabled={done}>
          {submitting ? 'Saving...' : 'Reset Password'}
        </Button>
      </form>

      {error && (
        <p className="mt-2 text-center text-sm">
          <Link to="/forgot-password" className="font-medium text-red underline transition-colors duration-150">
            Send a new code
          </Link>
        </p>
      )}

      <p className="mt-4 text-center text-sm text-muted">
        <Link to="/login" className="font-semibold text-red transition-colors duration-150 hover:underline">
          Back to login
        </Link>
      </p>
    </AuthSplit>
  );
}

export default ResetPassword;