import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// SCR-01 Login
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/tasks';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const emailInvalid = emailTouched && !EMAIL_RE.test(email);

  const submit = async (e) => {
    e.preventDefault();
    setEmailTouched(true);
    if (!EMAIL_RE.test(email) || !password) return;
    setLoading(true);
    setError('');
    try {
      await login({ email, password });
      navigate(from, { replace: true }); // back to where they were going
    } catch (err) {
      setError(err?.response?.status === 401 ? 'Invalid email or password' : err?.response?.data?.message || 'Unable to reach the server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h1>PulseWorks AI</h1>
      <form onSubmit={submit} noValidate>
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            placeholder="name@college.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setEmailTouched(true)}
            pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
            className={emailInvalid ? 'invalid' : ''}
            autoComplete="email"
            required
            autoFocus
          />
          {emailInvalid && <small className="field-error">Enter a valid email address</small>}
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            placeholder="••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <Button type="submit" loading={loading} className="block">
          Log in
        </Button>
      </form>
      <p className="auth-switch">
        New here? <Link to="/signup">Create a workspace</Link>
      </p>
    </div>
  );
}
