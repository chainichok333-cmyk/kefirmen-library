import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { notificationsApi } from '../api/notifications';
import { useAuth } from './AuthContext';

const NotificationsContext = createContext(null);
export const useNotifications = () => useContext(NotificationsContext);

const POLL_MS = 60000;

export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState({ items: [], unread: 0, loading: true });

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const data = await notificationsApi.list();
      setState({ items: data.items, unread: data.unread, loading: false });
    } catch {
      setState((s) => ({ ...s, loading: false }));
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setState({ items: [], unread: 0, loading: false });
      return undefined;
    }
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [user, refresh]);

  const value = useMemo(() => ({ ...state, refresh }), [state, refresh]);
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
