import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { School as SchoolIcon } from 'lucide-react';
import apiClient from '../api/client';
import AuthSplit from '../components/AuthSplit';
import { TextField, SelectField, PasswordField } from '../components/Controls';
import Button from '../components/Button';

function RegisterSchool() {
  const [schoolName, setSchoolName] = useState('');
  const [schoolType, setSchoolType] = useState('secondary');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await apiClient.post('/register-school/', {
        school_name: schoolName,
        school_type: schoolType,
        admin_username: adminUsername,
        admin_email: adminEmail,
        admin_password: adminPassword,
      });

      localStorage.setItem('authToken', response.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError('Could not register school. Check your details and try again.');
      setShaking(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplit>
      <span className="grid h-[38px] w-[38px] place-items-center rounded-btn bg-ink text-white">
        <SchoolIcon size={18} strokeWidth={1.8} aria-hidden />
      </span>
      <h1 className="mt-4 text-[28px]">Register your school</h1>
      <p className="mt-1 mb-6 text-[13.5px] text-muted">Get your school set up on SchoolHub.</p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`flex flex-col gap-4 ${shaking ? 'animate-shake' : ''}`}
        onAnimationEnd={() => setShaking(false)}
      >
        <TextField id="rs-name" label="School name" autoFocus value={schoolName} onChange={(e) => setSchoolName(e.target.value)} required />
        <SelectField
          id="rs-type"
          label="School type"
          value={schoolType}
          onChange={(e) => setSchoolType(e.target.value)}
          options={[
            { value: 'primary', label: 'Primary' },
            { value: 'secondary', label: 'Secondary' },
            { value: 'college', label: 'College' },
            { value: 'university', label: 'University' },
          ]}
        />
        <TextField id="rs-username" label="Admin username" value={adminUsername} onChange={(e) => setAdminUsername(e.target.value)} required />
        <TextField id="rs-email" label="Admin email" type="email" autoComplete="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} required />
        <PasswordField
          id="rs-password"
          label="Admin password"
          autoComplete="new-password"
          value={adminPassword}
          onChange={(e) => setAdminPassword(e.target.value)}
          required
        />
        <p id="rs-error" role="alert" aria-live="polite" className={error ? 'text-[13px] font-medium text-red' : 'hidden'}>
          {error || ' '}
        </p>
        <Button type="submit" variant="red" loading={submitting} className="mt-1">
          {submitting ? 'Registering...' : 'Register School'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-red transition-colors duration-150 hover:underline">
          Log in
        </Link>
      </p>
    </AuthSplit>
  );
}

export default RegisterSchool;
