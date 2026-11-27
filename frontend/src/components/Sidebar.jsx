import { NavLink } from 'react-router-dom';
import { FiHome, FiCreditCard, FiRepeat, FiList, FiSettings, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../context/useAuth';
import './Sidebar.css';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', Icon: FiHome },
  { to: '/accounts', label: 'Accounts', Icon: FiCreditCard },
  { to: '/transfers', label: 'Transfers', Icon: FiRepeat },
  { to: '/transactions', label: 'Transactions', Icon: FiList },
  { to: '/settings', label: 'Settings', Icon: FiSettings },
];

export default function Sidebar() {
  const { logout } = useAuth();
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-logo">B</span>
        <span>Banking App</span>
      </div>
      <nav className="sidebar-nav">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
            <Icon /> {label}
          </NavLink>
        ))}
      </nav>
      <button className="sidebar-link sidebar-logout" onClick={logout}>
        <FiLogOut /> Logout
      </button>
    </aside>
  );
}
