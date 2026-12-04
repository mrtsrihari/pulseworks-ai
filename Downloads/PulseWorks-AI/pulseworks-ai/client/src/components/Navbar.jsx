import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const initials = (u) =>
  (u?.name || u?.email || '?')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => setQ(params.get('q') || ''), [params]);

  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/tasks?q=${encodeURIComponent(term)}` : '/tasks');
  };

  const onLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar">
      <Link to="/tasks" className="brand">
        PulseWorks
      </Link>
      <form className="nav-search" onSubmit={onSearch} role="search">
        <input
          type="search"
          placeholder="Search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search tasks"
        />
      </form>
      <div className="nav-right" ref={menuRef}>
        <span className={`role-chip role-${user.role}`}>{user.role}</span>
        <button className="avatar" onClick={() => setOpen((o) => !o)} aria-label="Account menu" title={user.email}>
          {initials(user)}
        </button>
        {open && (
          <div className="menu">
            <div className="menu-head">
              <strong>{user.name || 'Unnamed user'}</strong>
              <span>{user.email}</span>
            </div>
            <Link to="/settings" onClick={() => setOpen(false)}>
              Settings
            </Link>
            <button onClick={onLogout}>Log out</button>
          </div>
        )}
      </div>
    </header>
  );
}
