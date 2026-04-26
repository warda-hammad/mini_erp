import { useState, useMemo } from 'react';
import { CalendarDays, TrendingUp, Package, DollarSign, BarChart2 } from 'lucide-react';
import { startOfDay, startOfWeek, startOfMonth, isAfter } from 'date-fns';
import { useERP } from '../context/ERPContext';
import { useSettings } from '../context/SettingsContext';

const DATE_FILTERS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'all', label: 'All Time' },
  { id: 'custom', label: 'Custom' },
];

const fmt = (n, currency) =>
  `${currency} ${Number(n).toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function getStart(filterId) {
  const now = new Date();
  switch (filterId) {
    case 'today': return startOfDay(now);
    case 'week': return startOfWeek(now, { weekStartsOn: 1 });
    case 'month': return startOfMonth(now);
    default: return null;
  }
}

export default function Reports() {
  const { invoices, products, getProduct } = useERP();
  const { settings } = useSettings();
  const currency = settings.currency;

  const [filter, setFilter] = useState('month');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const filteredInvoices = useMemo(() => {
    if (filter === 'all') return invoices;
    if (filter === 'custom') {
      return invoices.filter(inv => {
        const d = new Date(inv.date);
        if (customFrom && d < new Date(customFrom)) return false;
        if (customTo && d > new Date(customTo + 'T23:59:59')) return false;
        return true;
      });
    }
    const start = getStart(filter);
    return start ? invoices.filter(inv => isAfter(new Date(inv.date), start)) : invoices;
  }, [invoices, filter, customFrom, customTo]);

  const totalRevenue = filteredInvoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalTax = filteredInvoices.reduce((s, i) => s + i.tax, 0);
  const totalSubtotal = filteredInvoices.reduce((s, i) => s + i.subtotal, 0);
  const invoiceCount = filteredInvoices.length;

  const productRevenue = useMemo(() => {
    const map = {};
    filteredInvoices.forEach(inv => {
      inv.items.forEach(item => {
        if (!map[item.productId]) map[item.productId] = { qty: 0, revenue: 0 };
        map[item.productId].qty += item.quantity;
        map[item.productId].revenue += item.subTotal;
      });
    });
    return Object.entries(map)
      .map(([productId, data]) => ({ productId, ...data, product: getProduct(productId) }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);
  }, [filteredInvoices, getProduct]);

  const maxRevenue = productRevenue[0]?.revenue || 1;
  const inventoryValue = products.reduce((s, p) => s + p.price * p.stockQuantity, 0);
  const totalUnits = products.reduce((s, p) => s + p.stockQuantity, 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="page-subtitle">Business insights based on sales and inventory data.</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        <CalendarDays size={16} color="#64748b" />
        {DATE_FILTERS.map(f => (
          <button key={f.id} id={`report-filter-${f.id}`} onClick={() => setFilter(f.id)}
            style={{
              padding: '0.4rem 0.875rem', borderRadius: '2rem',
              border: `1px solid ${filter === f.id ? '#6366f1' : '#2d3148'}`,
              background: filter === f.id ? 'rgba(99,102,241,0.15)' : 'transparent',
              color: filter === f.id ? '#a5b4fc' : '#64748b',
              cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, transition: 'all 0.2s',
            }}>
            {f.label}
          </button>
        ))}
        {filter === 'custom' && (
          <>
            <input id="report-from" type="date" className="form-input" value={customFrom}
              onChange={e => setCustomFrom(e.target.value)}
              style={{ width: 'auto', padding: '0.375rem 0.75rem', fontSize: '0.8125rem' }} />
            <span style={{ color: '#64748b', fontSize: '0.8125rem' }}>to</span>
            <input id="report-to" type="date" className="form-input" value={customTo}
              onChange={e => setCustomTo(e.target.value)}
              style={{ width: 'auto', padding: '0.375rem 0.75rem', fontSize: '0.8125rem' }} />
          </>
        )}
      </div>

      <div className="summary-grid" style={{ marginBottom: '1.75rem' }}>
        {[
          { cls: 'revenue', icon: <DollarSign size={20} />, value: fmt(totalRevenue, currency), label: 'Total Revenue' },
          { cls: 'invoices', icon: <BarChart2 size={20} />, value: invoiceCount, label: 'Invoices Issued' },
          { cls: 'stock', icon: <TrendingUp size={20} />, value: fmt(totalTax, currency), label: 'Tax Collected' },
          { cls: 'products', icon: <Package size={20} />, value: fmt(totalSubtotal, currency), label: 'Net Subtotal' },
        ].map(card => (
          <div key={card.label} className={`summary-card ${card.cls}`}>
            <div className={`summary-icon ${card.cls}`}>{card.icon}</div>
            <div className="summary-value" style={{ fontSize: '1.35rem' }}>{card.value}</div>
            <div className="summary-label">{card.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', alignItems: 'start' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
            <TrendingUp size={18} color="#818cf8" />
            <h2 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 700, color: '#f1f5f9' }}>Top Selling Products</h2>
            <span className="badge badge-blue" style={{ marginLeft: 'auto' }}>by Revenue</span>
          </div>

          {productRevenue.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <BarChart2 size={36} /><h3>No sales data</h3><p>No invoices in the selected period.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {productRevenue.map((item, idx) => (
                <div key={item.productId} id={`top-product-${idx}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.375rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <span style={{
                        width: 22, height: 22, borderRadius: '50%', background: 'rgba(99,102,241,0.15)',
                        color: '#818cf8', fontSize: '0.6875rem', fontWeight: 700, flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>{idx + 1}</span>
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#e2e8f0' }}>
                          {item.product?.name || 'Unknown'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{item.qty} units sold</div>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#34d399' }}>
                      {fmt(item.revenue, currency)}
                    </span>
                  </div>
                  <div className="stock-bar">
                    <div className="stock-fill" style={{
                      width: `${(item.revenue / maxRevenue) * 100}%`, height: '6px',
                      background: idx === 0 ? 'linear-gradient(90deg,#6366f1,#8b5cf6)'
                        : idx === 1 ? 'linear-gradient(90deg,#0ea5e9,#38bdf8)'
                        : 'linear-gradient(90deg,#10b981,#34d399)',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
              <Package size={18} color="#34d399" />
              <h2 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 700, color: '#f1f5f9' }}>Inventory Valuation</h2>
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#34d399', marginBottom: '0.25rem' }}>
              {fmt(inventoryValue, currency)}
            </div>
            <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>Total stock value at current prices</div>
            <div style={{ marginTop: '1rem', borderTop: '1px solid #1e2235', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { label: 'Total Products', value: products.length },
                { label: 'Total Units in Stock', value: totalUnits.toLocaleString() },
                { label: 'Avg. Value/Unit', value: totalUnits > 0 ? fmt(inventoryValue / totalUnits, currency) : '—' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                  <span style={{ color: '#64748b' }}>{r.label}</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 style={{ margin: '0 0 1rem', fontSize: '0.9375rem', fontWeight: 700, color: '#f1f5f9' }}>Sales Breakdown</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {[
                { label: 'Gross Revenue', value: fmt(totalRevenue, currency), color: '#818cf8' },
                { label: 'Net Subtotal', value: fmt(totalSubtotal, currency), color: '#94a3b8' },
                { label: 'Tax Collected', value: fmt(totalTax, currency), color: '#fbbf24' },
                { label: 'Invoice Count', value: invoiceCount, color: '#38bdf8' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid #141720' }}>
                  <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>{r.label}</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: r.color }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
