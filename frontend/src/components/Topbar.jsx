import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import NotificationBell from './NotificationBell';
import './Topbar.css';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/accounts': 'Accounts',
  '/transfers': 'Transfers',
  '/transactions': 'Transactions',
  '/settings': 'Settings',
  '/create-account': 'Create Account',
};

export default function Topbar() {
  const { pathname } = useLocation();
  const { username } = useAuth();
  return (
    <header className="topbar">
      <h1>{TITLES[pathname] ?? ''}</h1>
      <div className="topbar-right">
        <NotificationBell />
        <div className="topbar-user">
          <span className="avatar">{(username ?? '').slice(0, 2).toUpperCase()}</span>
          <span>{username}</span>
        </div>
      </div>
    </header>
  );
}
