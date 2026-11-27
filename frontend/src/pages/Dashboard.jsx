import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import useAccounts from '../hooks/useAccounts';
import useTransactions from '../hooks/useTransactions';
import { describeTransaction, formatMoney } from '../utils/transactionUtils';
import SkeletonList from '../components/SkeletonList';
import './Dashboard.css';
import './TransactionHistory.css';

export default function Dashboard() {
  const [show, setShow] = useState(true);
  const { accounts, loading: accLoading } = useAccounts();
  const { transactions, loading: txLoading } = useTransactions();
  const total = accounts.reduce((sum, a) => sum + Number(a.balance), 0);

  return (
    <div className="dashboard">
      <div className="card balance-card">
        <div className="balance-top">
          <span className="text-muted">Total Balance</span>
          <button className="icon-btn" onClick={() => setShow(!show)} aria-label="Toggle balance">
            {show ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
        <div className="balance-amount">{show ? `${formatMoney(total)}` : '••••••'}</div>
        <div className="quick-actions">
          <Link className="button action-link" to="/transfers">Transfer</Link>
          <Link className="button action-link" to="/transfers?tab=add-money">Add Money</Link>
          <Link className="button action-link" to="/transfers?tab=withdraw">Withdraw</Link>
          <Link className="button-secondary action-link" to="/accounts">View Accounts</Link>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="panel-header">
            <h2>Your Accounts</h2>
            <Link className="link" to="/accounts">View all →</Link>
          </div>
          {accLoading ? <SkeletonList /> : accounts.slice(0, 3).map((a) => (
            <div className="mini-row" key={a.accountNumber}>
              <span>{a.accountType} •••• {String(a.accountNumber).slice(-4)}</span>
              <strong>{formatMoney(a.balance)}</strong>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="panel-header">
            <h2>Recent Transactions</h2>
            <Link className="link" to="/transactions">View all →</Link>
          </div>
          {txLoading ? <SkeletonList /> : transactions.slice(0, 5).map((t) => {
            const { label, sign } = describeTransaction(t);
            return (
              <div className="mini-row" key={t.id}>
                <div>
                  <div className="history-label">{label}</div>
                  <div className="history-date">{new Date(t.timestamp).toLocaleDateString()}</div>
                </div>
                <span className={sign === '+' ? 'amount-positive' : 'amount-negative'}>{sign}{formatMoney(t.amount)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
