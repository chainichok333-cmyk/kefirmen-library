import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { AUTH_EXPIRED_EVENT } from '../api/client';
import { storage } from '../utils/storage';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const homeFor = (user) => (user?.role === 'ADMIN' ? '/admin' : '/profile');

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.getUser());
  const navigate = useNavigate();
  const toast = useToast();

  const login = useCallback(async (email, password) => {
    const session = await authApi.login(email, password);
    storage.setSession(session.token, session.user);
    setUser(session.user);
    return session.user;
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((current) => {
      const next = { ...current, ...patch };
      storage.setSession(storage.getToken(), next);
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    storage.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    const onExpired = () => {
      logout();
      toast.error('Сессия истекла');
      navigate('/login');
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [logout, navigate, toast]);

  const value = useMemo(
    () => ({ user, login, logout, updateUser }),
    [user, login, logout, updateUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
