import useTransactions from '../hooks/useTransactions';
import { describeTransaction, formatMoney } from '../utils/transactionUtils';
import SkeletonList from '../components/SkeletonList';
import './TransactionHistory.css';

export default function TransactionHistory() {
  const { transactions, loading, error } = useTransactions();
  return (
    <div className="card">
      <div className="panel-header"><h2>All transactions</h2></div>
      {error && <p className="error-text">{error}</p>}
      {loading ? <SkeletonList /> : transactions.length === 0 ? (
        <p className="text-muted">No transactions yet.</p>
      ) : transactions.map((t) => {
        const { label, sign } = describeTransaction(t);
        return (
          <div className="mini-row" key={t.id}>
            <div>
              <div className="history-label">{label}</div>
              <div className="history-date">{new Date(t.timestamp).toLocaleString()}</div>
            </div>
            <span className={sign === '+' ? 'amount-positive' : 'amount-negative'}>{sign}{formatMoney(t.amount)}</span>
          </div>
        );
      })}
    </div>
  );
}
