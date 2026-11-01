import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import apiClient from '../api/client';
import AuthSplit from '../components/AuthSplit';
import { TextField } from '../components/Controls';
import Button from '../components/Button';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      await apiClient.post('/password_reset/', { email });
      setMessage('If that email has an account, we sent a 6-digit code. It expires in 10 minutes.');
      navigate('/reset-password', { state: { email } });
    } catch (err) {
      setError('Something went wrong. Please try again.');
      setShaking(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplit>
      <span className="grid h-[38px] w-[38px] place-items-center rounded-btn bg-ink text-white">
        <RotateCcw size={18} strokeWidth={1.8} aria-hidden />
      </span>
      <h1 className="mt-4 text-[28px]">Forgot password</h1>
      <p className="mt-1 mb-6 text-[13.5px] text-muted">Enter your email and we will send you a reset link.</p>

      {message ? (
        <p className="rounded-panel border border-line bg-[#e1f0e6] px-4 py-3 text-sm font-medium text-[#17603a]">{message}</p>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className={`flex flex-col gap-4 ${shaking ? 'animate-shake' : ''}`}
          onAnimationEnd={() => setShaking(false)}
        >
          <TextField
            id="fp-email"
            label="Email"
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <p id="fp-error" role="alert" aria-live="polite" className={error ? 'text-[13px] font-medium text-red' : 'hidden'}>
            {error || ' '}
          </p>
          <Button type="submit" variant="red" loading={submitting}>
            {submitting ? 'Sending...' : 'Send Reset Link'}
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

export default ForgotPassword;
