import { useState, useEffect, useCallback, useMemo } from 'react';
import axiosInstance from '../api/axiosInstance.js';

const POLL_MS = 15000;

// Loads notifications for all of the user's accounts and refreshes them every 15 seconds.
function useNotifications(accounts) {
  const [notifications, setNotifications] = useState([]);
  const [version, setVersion] = useState(0);
  const accountKey = useMemo(() => accounts.map((a) => a.accountNumber).join(','), [accounts]);

  useEffect(() => {
    if (!accountKey) return undefined;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await axiosInstance.get('/api/notifications', { params: { accounts: accountKey } });
        if (!cancelled) setNotifications(res.data);
      } catch (err) {
        console.error('Failed to load notifications:', err);
      }
    };
    load();
    const id = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [accountKey, version]);

  const markAllRead = useCallback(async () => {
    if (!accountKey) return;
    setNotifications((list) => list.map((n) => ({ ...n, seen: true })));
    try {
      await axiosInstance.put('/api/notifications/read', null, { params: { accounts: accountKey } });
    } catch (err) {
      console.error('Failed to mark notifications as read:', err);
      setVersion((v) => v + 1); // reload the real state from the server
    }
  }, [accountKey]);

  const unreadCount = notifications.filter((n) => !n.seen).length;
  return { notifications, unreadCount, markAllRead };
}

export default useNotifications;
