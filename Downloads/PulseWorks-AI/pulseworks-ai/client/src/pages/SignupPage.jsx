import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { errorMessage } from '../services/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const errors = {
    email: !EMAIL_RE.test(form.email) ? 'Enter a valid email address' : '',
    password: form.password.length < 8 ? 'Password must be at least 8 characters' : '',
    confirm: form.confirm !== form.password ? 'Passwords do not match' : '',
  };
  const show = (f) => touched[f] && errors[f];
  const set = (f) => (e) => setForm((s) => ({ ...s, [f]: e.target.value }));
  const blur = (f) => () => setTouched((t) => ({ ...t, [f]: true }));

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true, confirm: true });
    if (errors.email || errors.password || errors.confirm) return;
    setLoading(true);
    setError('');
    try {
      await signup({ name: form.name, email: form.email, password: form.password });
      navigate('/tasks', { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Could not create account'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h1>Create your workspace</h1>
      <form onSubmit={submit} noValidate>
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}
        <label className="field">
          <span>Name</span>
          <input value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" autoFocus />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={set('email')}
            onBlur={blur('email')}
            placeholder="name@college.edu"
            className={show('email') ? 'invalid' : ''}
            autoComplete="email"
          />
          {show('email') && <small className="field-error">{errors.email}</small>}
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={form.password}
            onChange={set('password')}
            onBlur={blur('password')}
            className={show('password') ? 'invalid' : ''}
            autoComplete="new-password"
          />
          {show('password') && <small className="field-error">{errors.password}</small>}
        </label>
        <label className="field">
          <span>Confirm password</span>
          <input
            type="password"
            value={form.confirm}
            onChange={set('confirm')}
            onBlur={blur('confirm')}
            className={show('confirm') ? 'invalid' : ''}
            autoComplete="new-password"
          />
          {show('confirm') && <small className="field-error">{errors.confirm}</small>}
        </label>
        <Button type="submit" loading={loading} className="block">
          Create account
        </Button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
