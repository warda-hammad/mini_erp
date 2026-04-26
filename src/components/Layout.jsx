import {
  LayoutDashboard, Package, FileText, TrendingUp, Settings,
  Zap, Search, User
} from 'lucide-react';
import { format } from 'date-fns';
import { useERP } from '../context/ERPContext';
import { useSettings } from '../context/SettingsContext';
import NotificationBell from './NotificationBell';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'invoices', label: 'Sales Invoices', icon: FileText },
];

const SYSTEM_ITEMS = [
  { id: 'reports', label: 'Reports', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children, activePage, onNavigate, searchQuery, onSearchChange }) {
  const { lowStockProducts } = useERP();
  const { settings } = useSettings();
  const now = new Date();

  const initials = settings.userName
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="layout-wrapper">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Zap size={20} color="white" />
          </div>
          <div>
            <div className="logo-text">Nex<span>ERP</span></div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Main Menu</div>
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                className={`nav-link${activePage === item.id ? ' active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={18} />
                {item.label}
                {item.id === 'inventory' && lowStockProducts.length > 0 && (
                  <span style={{
                    marginLeft: 'auto',
                    background: '#ef4444',
                    color: 'white',
                    fontSize: '0.625rem',
                    fontWeight: 700,
                    borderRadius: '1rem',
                    padding: '0.1rem 0.4rem',
                  }}>
                    {lowStockProducts.length}
                  </span>
                )}
              </button>
            );
          })}

          <div className="nav-section-label" style={{ marginTop: '1rem' }}>System</div>
          {SYSTEM_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                className={`nav-link${activePage === item.id ? ' active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            id="nav-profile"
            className={`user-card${activePage === 'profile' ? ' active' : ''}`}
            onClick={() => onNavigate('profile')}
            style={{
              background: activePage === 'profile' ? 'rgba(99,102,241,0.1)' : '#1a1d27',
              border: activePage === 'profile' ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
              cursor: 'pointer', width: '100%', textAlign: 'left',
              transition: 'all 0.2s',
            }}
          >
            <div className="user-avatar">{initials}</div>
            <div>
              <div className="user-name">{settings.userName}</div>
              <div className="user-role">{settings.userRole}</div>
            </div>
            <User size={14} style={{ marginLeft: 'auto', color: '#64748b' }} />
          </button>
        </div>
      </aside>

      {/* Topbar */}
      <header className="topbar">
        <div className="topbar-search">
          <Search size={15} color="#4b5563" />
          <input
            id="global-search"
            type="text"
            placeholder="Search products, invoices, customers…"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
          />
        </div>

        <div className="topbar-right">
          <div className="topbar-date">
            {format(now, 'EEE, dd MMM yyyy')}
          </div>

          <NotificationBell onNavigate={onNavigate} />

          <button
            id="topbar-profile-btn"
            onClick={() => onNavigate('profile')}
            className="user-avatar"
            style={{ width: 32, height: 32, fontSize: '0.75rem', cursor: 'pointer', border: 'none', flexShrink: 0 }}
          >
            {initials}
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
