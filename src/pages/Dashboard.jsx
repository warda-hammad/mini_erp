import { useERP } from '../context/ERPContext';
import { format } from 'date-fns';
import {
  DollarSign, FileText, AlertTriangle, Package,
  TrendingUp, ArrowUpRight, Clock
} from 'lucide-react';

const fmt = (n) => `EGP ${Number(n).toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Dashboard({ onNavigate }) {
  const { products, invoices, customers, totalRevenue, lowStockProducts, recentInvoices, getCustomer } = useERP();

  const summaryCards = [
    {
      key: 'revenue',
      label: 'Total Revenue',
      value: fmt(totalRevenue),
      icon: DollarSign,
      change: '+12.4%',
      positive: true,
    },
    {
      key: 'invoices',
      label: 'Total Invoices',
      value: invoices.length,
      icon: FileText,
      change: `+${invoices.length} this month`,
      positive: true,
    },
    {
      key: 'stock',
      label: 'Low Stock Alerts',
      value: lowStockProducts.length,
      icon: AlertTriangle,
      change: lowStockProducts.length > 0 ? 'Action needed' : 'All clear',
      positive: lowStockProducts.length === 0,
    },
    {
      key: 'products',
      label: 'Total Products',
      value: products.length,
      icon: Package,
      change: `${customers.length} customers`,
      positive: true,
    },
  ];

  const getStockBadge = (qty) => {
    if (qty <= 0) return { cls: 'badge-red', label: 'Out of Stock' };
    if (qty <= 5) return { cls: 'badge-red', label: 'Critical' };
    if (qty <= 10) return { cls: 'badge-yellow', label: 'Low Stock' };
    return { cls: 'badge-green', label: 'In Stock' };
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back, Admin. Here's what's happening today.</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        {summaryCards.map(card => {
          const Icon = card.icon;
          return (
            <div key={card.key} className={`summary-card ${card.key}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className={`summary-icon ${card.key}`}>
                  <Icon size={18} />
                </div>
                <div className={`summary-change${card.positive ? '' : ' negative'}`}>
                  <TrendingUp size={12} />
                  {card.change}
                </div>
              </div>
              <div className="summary-value">{card.value}</div>
              <div className="summary-label">{card.label}</div>
            </div>
          );
        })}
      </div>

      {/* Bottom Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        {/* Recent Invoices */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={16} color="#818cf8" />
              Recent Invoices
            </h2>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('invoices')}>
              View All <ArrowUpRight size={14} />
            </button>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <FileText size={32} />
              <p>No invoices yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {recentInvoices.map(inv => {
                const customer = getCustomer(inv.customerId);
                return (
                  <div key={inv.id} className="activity-item">
                    <div className="activity-dot" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#e2e8f0' }}>
                        {inv.id}
                        <span style={{ fontWeight: 400, color: '#64748b', marginLeft: '0.5rem' }}>
                          – {customer?.name || 'Unknown'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {format(new Date(inv.date), 'dd MMM yyyy, HH:mm')}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#818cf8' }}>
                      {fmt(inv.totalAmount)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={16} color="#fbbf24" />
              Stock Alerts
            </h2>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('inventory')}>
              Manage <ArrowUpRight size={14} />
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <Package size={32} />
              <h3>All stocked up!</h3>
              <p>No low stock items</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {lowStockProducts.slice(0, 5).map(p => {
                const badge = getStockBadge(p.stockQuantity);
                const fillPct = Math.min(100, (p.stockQuantity / 50) * 100);
                const fillColor = p.stockQuantity <= 5 ? '#ef4444' : '#f59e0b';
                return (
                  <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontSize: '0.875rem', color: '#e2e8f0', fontWeight: 500 }}>{p.name}</span>
                        <span className="sku-tag" style={{ marginLeft: '0.5rem' }}>{p.sku}</span>
                      </div>
                      <span className={`badge ${badge.cls}`}>{badge.label}: {p.stockQuantity}</span>
                    </div>
                    <div className="stock-bar">
                      <div className="stock-fill" style={{ width: `${fillPct}%`, background: fillColor }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
