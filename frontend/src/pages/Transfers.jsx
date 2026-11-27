import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axiosInstance';
import { extractErrorMessage } from '../api/errorUtils';
import useAccounts from '../hooks/useAccounts';
import SuccessModal from '../components/SuccessModal';
import { formatMoney } from '../utils/transactionUtils';
import './Transfers.css';

export default function Transfers() {
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab = rawTab === 'add-money' || rawTab === 'withdraw' ? rawTab : 'transfer';
  const { accounts, refetch } = useAccounts();

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  // Frozen accounts can't move money, so only offer ACTIVE ones.
  const activeAccounts = accounts.filter((a) => a.status === 'ACTIVE');
  const hasFrozen = accounts.length > activeAccounts.length;
  const fromAccount = activeAccounts.some((a) => a.accountNumber === from)
    ? from
    : activeAccounts[0]?.accountNumber || '';

  const switchTab = (t) => {
    setParams(t === 'transfer' ? {} : { tab: t });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (tab === 'transfer') {
        await api.post('/api/transactions/transfer', {
          fromAccountNumber: fromAccount, toAccountNumber: to, amount: Number(amount),
        });
        setSuccess({ title: 'Transfer successful', message: `₹${amount} was sent to ${to.slice(0, 8)}...` });
      } else if (tab === 'withdraw') {
        await api.post('/api/transactions/withdraw', {
          accountNumber: fromAccount, amount: Number(amount),
        });
        setSuccess({ title: 'Withdrawal successful', message: `₹${amount} was withdrawn from your account.` });
      } else {
        await api.post('/api/transactions/deposit', {
          accountNumber: fromAccount, amount: Number(amount),
        });
        setSuccess({ title: 'Money added', message: `₹${amount} was added to your account.` });
      }
    } catch (err) {
      console.error('Request failed:', err);
      const fallbacks = {
        transfer: 'Transfer failed. Please try again.',
        withdraw: 'Withdrawal failed. Please try again.',
        'add-money': 'Could not add money. Please try again.',
      };
      setError(extractErrorMessage(err, fallbacks[tab]));
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setSuccess(null); setTo(''); setAmount('');
    refetch();
  };

  return (
    <div className="card transfers-card">
      <div className="tab-bar">
        <button className={tab === 'transfer' ? 'tab active' : 'tab'} onClick={() => switchTab('transfer')}>Transfer</button>
        <button className={tab === 'add-money' ? 'tab active' : 'tab'} onClick={() => switchTab('add-money')}>Add Money</button>
        <button className={tab === 'withdraw' ? 'tab active' : 'tab'} onClick={() => switchTab('withdraw')}>Withdraw</button>
      </div>
      <form onSubmit={handleSubmit} className="transfer-form">
        <label className="text-muted">{tab === 'transfer' ? 'From account' : 'Account'}</label>
        <select className="input" value={fromAccount} onChange={(e) => setFrom(e.target.value)}>
          {activeAccounts.map((a) => (
            <option key={a.accountNumber} value={a.accountNumber}>
              {a.accountType} — {a.accountNumber} ({formatMoney(a.balance)})
            </option>
          ))}
        </select>
        {hasFrozen && <p className="text-muted">Frozen accounts are hidden because they can't process transactions.</p>}
        {tab === 'transfer' && (
          <>
            <label className="text-muted">Recipient account number</label>
            <input className="input" value={to} onChange={(e) => setTo(e.target.value)} required />
          </>
        )}
        <label className="text-muted">Amount</label>
        <input className="input" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        {error && <p className="error-text">{error}</p>}
        <button className="button" type="submit" disabled={submitting || !fromAccount}>
          {submitting ? 'Processing...' : { transfer: 'Transfer', withdraw: 'Withdraw', 'add-money': 'Add money' }[tab]}
        </button>
      </form>
      {success && <SuccessModal title={success.title} message={success.message} onClose={closeModal} />}
    </div>
  );
}
