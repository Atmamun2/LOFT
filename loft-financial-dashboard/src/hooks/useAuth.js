import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export function useAuth() {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);   // checking stored token on mount
  const [error, setError]     = useState('');

  // On mount: validate any stored token
  useEffect(() => {
    const stored = localStorage.getItem('loft_token');
    if (!stored) { setLoading(false); return; }
    api.me()
      .then(u => setUser(u))
      .catch(() => localStorage.removeItem('loft_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (username, password) => {
    setError('');
    const data = await api.login(username, password);
    localStorage.setItem('loft_token', data.token);
    setUser(data.user);
  }, []);

  const register = useCallback(async (username, email, password) => {
    setError('');
    const data = await api.register(username, email, password);
    localStorage.setItem('loft_token', data.token);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('loft_token');
    setUser(null);
  }, []);

  return { user, loading, error, setError, login, register, logout };
}
