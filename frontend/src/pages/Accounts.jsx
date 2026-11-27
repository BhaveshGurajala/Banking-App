import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import { extractErrorMessage } from '../api/errorUtils';
import useAccounts from '../hooks/useAccounts';
import SkeletonList from '../components/SkeletonList';
import { formatMoney } from '../utils/transactionUtils';
import './Accounts.css';

export default function Accounts() {
  const { accounts, loading, error, refetch } = useAccounts();
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState('');

  const toggleFreeze = async (account) => {
    const freezing = account.status === 'ACTIVE';
    const verb = freezing ? 'freeze' : 'unfreeze';
    const warning = freezing ? ' It will not be able to send or receive money until you unfreeze it.' : '';
    if (!window.confirm(`Do you want to ${verb} account ${account.accountNumber}?${warning}`)) return;

    setActionError('');
    setBusy(account.accountNumber);
    try {
      await api.put(`/api/accounts/${account.accountNumber}/${verb}`);
      refetch();
    } catch (err) {
      console.error(`Failed to ${verb} account:`, err);
      setActionError(extractErrorMessage(err, `Could not ${verb} the account. Please try again.`));
    } finally {
      setBusy('');
    }
  };

  return (
    <div>
      <div className="panel-header">
        <h2>Your accounts</h2>
        <Link className="button" to="/create-account">+ Create account</Link>
      </div>
      {error && <p className="error-text">{error}</p>}
      {actionError && <p className="error-text">{actionError}</p>}
      {loading ? <SkeletonList /> : (
        <div className="accounts-grid">
          {accounts.map((a) => (
            <div className={a.status === 'FROZEN' ? 'card account-card frozen' : 'card account-card'} key={a.accountNumber}>
              <div className="account-card-top">
                <span className="account-type">{a.accountType}</span>
                <span className={`status-badge status-${a.status.toLowerCase()}`}>{a.status}</span>
              </div>
              <div className="account-balance">{formatMoney(a.balance)}</div>
              <div className="text-muted">{a.accountNumber}</div>
              {a.status !== 'CLOSED' && (
                <button
                  className="button-secondary freeze-btn"
                  onClick={() => toggleFreeze(a)}
                  disabled={busy === a.accountNumber}
                >
                  {a.status === 'ACTIVE' ? 'Freeze account' : 'Unfreeze account'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
