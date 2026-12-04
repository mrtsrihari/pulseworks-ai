import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const links = [
    { to: '/tasks', label: 'Tasks' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/settings', label: 'Settings' },
    // RBAC: Admin link is only rendered for admins
    ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <nav className="sidebar" aria-label="Primary">
      {links.map((l) => (
        <NavLink key={l.to} to={l.to} className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}>
          {l.label}
        </NavLink>
      ))}
    </nav>
  );
}
