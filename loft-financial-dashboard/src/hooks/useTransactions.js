import { useState } from 'react';

const DEMO_TRANSACTIONS = [
  {
    id: '1700000001000',
    timestamp: '2024-11-16T14:32:00.000Z',
    description: 'Salary Deposit',
    amount: 5000,
    type: 'INCOME',
    category: 'Salary',
    status: 'completed',
  },
  {
    id: '1700000002000',
    timestamp: '2024-11-16T09:15:00.000Z',
    description: 'Freelance Project',
    amount: 2450,
    type: 'INCOME',
    category: 'Freelance',
    status: 'completed',
  },
  {
    id: '1700000003000',
    timestamp: '2024-11-15T08:45:00.000Z',
    description: 'Dividend Income',
    amount: 1000,
    type: 'INCOME',
    category: 'Dividends',
    status: 'completed',
  },
  {
    id: '1700000004000',
    timestamp: '2024-11-15T10:00:00.000Z',
    description: 'Rent Payment',
    amount: 2000,
    type: 'EXPENSE',
    category: 'Rent',
    status: 'completed',
  },
  {
    id: '1700000005000',
    timestamp: '2024-11-15T11:30:00.000Z',
    description: 'Grocery Shopping – Whole Foods',
    amount: 650,
    type: 'EXPENSE',
    category: 'Groceries',
    status: 'completed',
  },
  {
    id: '1700000006000',
    timestamp: '2024-11-14T12:00:00.000Z',
    description: 'Utilities Bill',
    amount: 280,
    type: 'EXPENSE',
    category: 'Utilities',
    status: 'completed',
  },
  {
    id: '1700000007000',
    timestamp: '2024-11-14T13:00:00.000Z',
    description: 'Transportation',
    amount: 450,
    type: 'EXPENSE',
    category: 'Transport',
    status: 'completed',
  },
  {
    id: '1700000008000',
    timestamp: '2024-11-14T14:00:00.000Z',
    description: 'Miscellaneous Expenses',
    amount: 850,
    type: 'EXPENSE',
    category: 'Other',
    status: 'completed',
  },
  {
    id: '1700000009000',
    timestamp: '2024-11-13T15:00:00.000Z',
    description: 'Stock Purchase – AAPL',
    amount: 1500,
    type: 'ASSET_PURCHASE',
    category: 'Investment',
    status: 'completed',
  },
  {
    id: '1700000010000',
    timestamp: '2024-11-13T16:20:00.000Z',
    description: 'Loan Advance',
    amount: 500,
    type: 'LIABILITY_INC',
    category: 'Financing',
    status: 'completed',
  },
];

export const useTransactions = () => {
  const [transactions, setTransactions] = useState(DEMO_TRANSACTIONS);
  const [networkState, setNetworkState] = useState('synced');
  const [lastSync, setLastSync] = useState('just now');

  const addTransaction = (transactionData) => {
    const newTransaction = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...transactionData,
      status: 'completed',
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setNetworkState('syncing');

    setTimeout(() => {
      setNetworkState('synced');
      setLastSync('just now');
    }, 500);
  };

  return {
    transactions,
    addTransaction,
    networkState,
    lastSync,
    isLoading: networkState === 'syncing',
  };
};
