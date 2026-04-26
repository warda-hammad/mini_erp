import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const NotificationContext = createContext(null);

const loadFromStorage = (key, fallback) => {
  try {
    const s = localStorage.getItem(key);
    return s ? JSON.parse(s) : fallback;
  } catch { return fallback; }
};

const saveToStorage = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

function notifReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const n = {
        id: Date.now(),
        ...action.payload,
        read: false,
        createdAt: new Date().toISOString(),
      };
      return [n, ...state];
    }
    case 'MARK_READ':
      return state.map(n => n.id === action.id ? { ...n, read: true } : n);
    case 'MARK_ALL_READ':
      return state.map(n => ({ ...n, read: true }));
    case 'CLEAR_ALL':
      return [];
    default:
      return state;
  }
}

export function NotificationProvider({ children }) {
  const [notifications, dispatch] = useReducer(
    notifReducer,
    null,
    () => loadFromStorage('erp_notifications', [])
  );

  useEffect(() => {
    saveToStorage('erp_notifications', notifications);
  }, [notifications]);

  const pushNotification = useCallback((payload) => {
    dispatch({ type: 'ADD', payload });
  }, []);

  const markRead = useCallback((id) => {
    dispatch({ type: 'MARK_READ', id });
  }, []);

  const markAllRead = useCallback(() => {
    dispatch({ type: 'MARK_ALL_READ' });
  }, []);

  const clearAll = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      pushNotification,
      markRead,
      markAllRead,
      clearAll,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};
