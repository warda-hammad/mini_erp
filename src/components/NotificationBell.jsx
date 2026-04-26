import { useState, useRef, useEffect } from 'react';
import { Bell, X, Package, FileText, CheckCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationBell({ onNavigate }) {
  const { notifications, unreadCount, markRead, markAllRead, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleClick = (notif) => {
    markRead(notif.id);
    if (notif.page && onNavigate) {
      onNavigate(notif.page);
      setOpen(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'low_stock': return <Package size={14} color="#f59e0b" />;
      case 'invoice': return <FileText size={14} color="#818cf8" />;
      default: return <Bell size={14} color="#94a3b8" />;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case 'low_stock': return 'rgba(245,158,11,0.1)';
      case 'invoice': return 'rgba(99,102,241,0.1)';
      default: return 'rgba(148,163,184,0.1)';
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        id="topbar-notifications"
        className="topbar-badge"
        onClick={() => setOpen(o => !o)}
        aria-label="Notifications"
      >
        <Bell size={15} color="#94a3b8" />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            minWidth: 16, height: 16, borderRadius: '1rem',
            background: '#ef4444', color: 'white',
            fontSize: '0.6rem', fontWeight: 800,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid #13151f', padding: '0 3px',
          }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div id="notification-dropdown" style={{
          position: 'absolute', top: 'calc(100% + 10px)', right: 0,
          width: 360, maxHeight: 480,
          background: '#13151f', border: '1px solid #2d3148',
          borderRadius: '1rem', boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          zIndex: 500, display: 'flex', flexDirection: 'column',
          animation: 'slideUp 0.15s ease',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{ padding: '1rem 1.125rem', borderBottom: '1px solid #1e2235', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.9375rem' }}>Notifications</span>
              {unreadCount > 0 && (
                <span className="badge badge-red" style={{ marginLeft: '0.5rem', fontSize: '0.6875rem' }}>{unreadCount} unread</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {unreadCount > 0 && (
                <button id="mark-all-read" onClick={markAllRead}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#818cf8', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem', borderRadius: '0.375rem' }}
                  title="Mark all as read">
                  <CheckCheck size={13} /> Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', padding: '0.25rem' }}>
                <X size={14} />
              </button>
            </div>
          </div>

          {/* List */}
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#4b5563' }}>
                <Bell size={32} style={{ margin: '0 auto 0.5rem', display: 'block', color: '#2d3148' }} />
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>All caught up!</div>
                <div style={{ fontSize: '0.8125rem' }}>No notifications yet.</div>
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  id={`notif-${n.id}`}
                  onClick={() => handleClick(n)}
                  style={{
                    padding: '0.875rem 1.125rem',
                    borderBottom: '1px solid #141720',
                    cursor: n.page ? 'pointer' : 'default',
                    background: n.read ? 'transparent' : 'rgba(99,102,241,0.04)',
                    transition: 'background 0.15s',
                    display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#181b26'}
                  onMouseLeave={e => e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(99,102,241,0.04)'}
                >
                  <div style={{
                    width: 30, height: 30, borderRadius: '50%',
                    background: getColor(n.type), flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {getIcon(n.type)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: n.read ? 500 : 700, color: n.read ? '#94a3b8' : '#e2e8f0', lineHeight: 1.4 }}>
                      {n.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>{n.message}</div>
                    <div style={{ fontSize: '0.6875rem', color: '#4b5563', marginTop: '0.3rem' }}>
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                  {!n.read && (
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#6366f1', flexShrink: 0, marginTop: 4 }} />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div style={{ padding: '0.75rem 1.125rem', borderTop: '1px solid #1e2235', display: 'flex', justifyContent: 'flex-end' }}>
              <button id="clear-all-notifications" onClick={clearAll}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
