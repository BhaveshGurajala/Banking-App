import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance.js';
import { extractErrorMessage } from '../api/errorUtils.js';
import { useAuth } from '../context/useAuth.js';

function useAccounts() {
  const { username } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  // Call this to reload accounts (e.g. after a transfer changes balances).
  const refetch = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await axiosInstance.get(`/api/accounts/user/${username}`);
        if (cancelled) return;
        setAccounts(response.data);
        setError('');
      } catch (err) {
        if (cancelled) return;
        console.error('Failed to load accounts:', err);
        setError(extractErrorMessage(err, 'Could not load your accounts.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [username, version]);

  return { accounts, loading, error, refetch };
}

export default useAccounts;
