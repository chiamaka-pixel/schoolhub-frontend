import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import apiClient from '../api/client';
import AuthSplit from '../components/AuthSplit';
import { PasswordField } from '../components/Controls';
import Button from '../components/Button';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setShaking(true);
      return;
    }

    if (!token) {
      setError('Missing or invalid reset link.');
      return;
    }

    setSubmitting(true);

    try {
      await apiClient.post('/password_reset/confirm/', { token, password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: any) {
      console.error('Password reset error:', err.response?.data || err);
      setError('This reset link is invalid or has expired. Please request a new one.');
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
      <p className="mt-1 mb-6 text-[13.5px] text-muted">Choose a new password for your account.</p>

      {success ? (
        <p className="rounded-panel border border-line bg-[#e1f0e6] px-4 py-3 text-sm font-medium text-[#17603a]">
          Password changed successfully. Redirecting to login...
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className={`flex flex-col gap-4 ${shaking ? 'animate-shake' : ''}`}
          onAnimationEnd={() => setShaking(false)}
        >
          <PasswordField
            id="rp-password"
            label="New password"
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? 'rp-error' : undefined}
            className={error ? 'border-red text-red' : ''}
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
            className={error ? 'border-red text-red' : ''}
            required
          />
          <p id="rp-error" role="alert" aria-live="polite" className={error ? 'text-[13px] font-medium text-red' : 'hidden'}>
            {error || ' '}
          </p>
          <Button type="submit" variant="red" loading={submitting}>
            {submitting ? 'Saving...' : 'Reset Password'}
          </Button>
        </form>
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
