import { useState, useCallback } from 'react';
import './index.css';
import { ERPProvider } from './context/ERPContext';
import { ToastProvider } from './context/ToastContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import { SettingsProvider } from './context/SettingsContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Invoices from './pages/Invoices';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import UserProfile from './pages/UserProfile';

// Inner app that has access to NotificationContext
function AppInner() {
  const [activePage, setActivePage] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const { pushNotification } = useNotifications();

  const handleNavigate = (page) => {
    setActivePage(page);
    setSearchQuery('');
  };

  // Callback passed to ERPProvider so it can push notifications
  const handleNotify = useCallback((payload) => {
    pushNotification(payload);
  }, [pushNotification]);

  // Low-stock notifier — called from Inventory when a product drops below 5
  const handleLowStockNotify = useCallback((productName) => {
    pushNotification({
      type: 'low_stock',
      title: 'Low Stock Alert',
      message: `"${productName}" has dropped below 5 units.`,
      page: 'inventory',
    });
  }, [pushNotification]);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'inventory':
        return <Inventory initialSearch={searchQuery} onLowStockAlert={handleLowStockNotify} />;
      case 'invoices':
        return <Invoices initialSearch={searchQuery} onLowStockAlert={handleLowStockNotify} />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      case 'profile':
        return <UserProfile />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <ERPProvider onNotify={handleNotify}>
      <Layout
        activePage={activePage}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        {renderPage()}
      </Layout>
    </ERPProvider>
  );
}

function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <NotificationProvider>
          <AppInner />
        </NotificationProvider>
      </ToastProvider>
    </SettingsProvider>
  );
}

export default App;
