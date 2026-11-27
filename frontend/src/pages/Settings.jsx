import { useAuth } from '../context/useAuth';
import './Settings.css';

export default function Settings() {
  const { username, logout } = useAuth();
  return (
    <div className="card settings-card">
      <span className="avatar settings-avatar">{(username ?? '').slice(0, 2).toUpperCase()}</span>
      <h2>{username}</h2>
      <p className="text-muted">Logged in</p>
      <button className="button-secondary" onClick={logout}>Logout</button>
    </div>
  );
}
