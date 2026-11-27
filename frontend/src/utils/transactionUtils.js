export function formatMoney(n) {
  return `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function describeTransaction(txn) {
  switch (txn.type) {
    case 'DEPOSIT':
      return { label: 'Money added', sign: '+' };
    case 'WITHDRAWAL':
      return { label: 'Withdrawal', sign: '-' };
    case 'TRANSFER':
      return {
        label: `Transfer to ${String(txn.toAccountNumber ?? '').slice(0, 8)}...`,
        sign: '-',
      };
    default:
      return { label: txn.type, sign: '' };
  }
}
