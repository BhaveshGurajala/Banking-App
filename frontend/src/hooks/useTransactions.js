import { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance.js';
import { extractErrorMessage } from '../api/errorUtils.js';
import useAccounts from './useAccounts.js';

function useTransactions() {
  const { accounts, loading: accLoading, error: accError } = useAccounts();
  const [transactions, setTransactions] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [txError, setTxError] = useState('');

  useEffect(() => {
    if (accLoading || accError) return;
    let cancelled = false;
    const load = async () => {
      try {
        const results = await Promise.all(
          accounts.map((acc) =>
            axiosInstance.get(`/api/transactions/account/${acc.accountNumber}`)
          )
        );
        if (cancelled) return;
        const merged = results.flatMap((res) => res.data);
        merged.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setTransactions(merged);
      } catch (err) {
        if (cancelled) return;
        console.error('Failed to load transactions:', err);
        setTxError(extractErrorMessage(err, 'Could not load transaction history.'));
      } finally {
        if (!cancelled) setLoaded(true);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [accounts, accLoading, accError]);

  return {
    transactions,
    loading: !accError && !loaded,
    error: accError || txError,
  };
}

export default useTransactions;
