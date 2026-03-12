import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export function useTransactions(isAuthenticated) {
  const [transactions, setTransactions] = useState([]);
  const [networkState, setNetworkState] = useState('idle');
  const [lastSync, setLastSync]         = useState('—');

  useEffect(() => {
    if (!isAuthenticated) { setTransactions([]); return; }
    setNetworkState('syncing');
    api.getTransactions()
      .then(data => {
        setTransactions(data);
        setNetworkState('synced');
        setLastSync('just now');
      })
      .catch(() => setNetworkState('error'));
  }, [isAuthenticated]);

  const addTransaction = useCallback(async (formData) => {
    setNetworkState('syncing');
    try {
      const created = await api.createTransaction(formData);
      setTransactions(prev => [created, ...prev]);
      setNetworkState('synced');
      setLastSync('just now');
      return created;
    } catch (err) {
      setNetworkState('error');
      throw err;
    }
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    setNetworkState('syncing');
    try {
      await api.deleteTransaction(id);
      setTransactions(prev => prev.filter(t => String(t.id) !== String(id)));
      setNetworkState('synced');
      setLastSync('just now');
    } catch (err) {
      setNetworkState('error');
      throw err;
    }
  }, []);

  return { transactions, addTransaction, deleteTransaction, networkState, lastSync };
}

// named export alias for backward compat with useFinancialStatements import
export const useTransactionsLegacy = useTransactions;
