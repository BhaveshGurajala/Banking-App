import { useState, useEffect, useRef } from 'react';
import { FiBell } from 'react-icons/fi';
import useAccounts from '../hooks/useAccounts';
import useNotifications from '../hooks/useNotifications';
import './NotificationBell.css';

function timeAgo(iso) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return new Date(iso).toLocaleDateString('en-IN');
}

export default function NotificationBell() {
  const { accounts } = useAccounts();
  const { notifications, unreadCount, markAllRead } = useNotifications(accounts);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close the dropdown when clicking outside of it.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <div className="bell" ref={ref}>
      <button className="icon-btn bell-btn" onClick={() => setOpen((o) => !o)} aria-label="Notifications">
        <FiBell />
        {unreadCount > 0 && <span className="bell-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>
      {open && (
        <div className="bell-menu card">
          <div className="bell-menu-header">
            <strong>Notifications</strong>
            {unreadCount > 0 && (
              <button className="link bell-mark" onClick={markAllRead}>Mark all as read</button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-muted bell-empty">No notifications yet</p>
          ) : (
            <ul className="bell-list">
              {notifications.map((n) => (
                <li key={n.id} className={n.seen ? 'bell-item' : 'bell-item unread'}>
                  <div>{n.message}</div>
                  <div className="text-muted bell-meta">
                    {n.accountNumber.slice(0, 8)}... &middot; {timeAgo(n.createdAt)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
