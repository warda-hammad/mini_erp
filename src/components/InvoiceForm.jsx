import { useState } from 'react';
import { Plus, Trash2, AlertCircle, UserPlus } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import ProductSearch from '../components/ProductSearch';

const fmt = (n) => `EGP ${Number(n).toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const EMPTY_LINE = { productId: '', quantity: 1, unitPrice: 0, subTotal: 0 };

export default function InvoiceForm({ onClose, onSuccess, onLowStockAlert }) {
  const { products, customers, createInvoice, addCustomer, getProduct } = useERP();
  const { addToast } = useToast();
  const { settings } = useSettings();
  const VAT_RATE = settings.taxRate / 100;

  const [customerId, setCustomerId] = useState('');
  const [lines, setLines] = useState([{ ...EMPTY_LINE, _key: Date.now() }]);
  const [errors, setErrors] = useState({});
  const [newCustomerMode, setNewCustomerMode] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });

  // ── Line Handlers ──────────────────────────────────────────────────────────
  const addLine = () =>
    setLines(prev => [...prev, { ...EMPTY_LINE, _key: Date.now() }]);

  const removeLine = (key) =>
    setLines(prev => prev.filter(l => l._key !== key));

  const updateLineProduct = (key, productId) => {
    const product = getProduct(productId);
    setLines(prev => prev.map(l =>
      l._key === key
        ? { ...l, productId, unitPrice: product?.price || 0, subTotal: (product?.price || 0) * l.quantity }
        : l
    ));
    // Clear line error
    setErrors(prev => ({ ...prev, [`line_${key}`]: '' }));
  };

  const updateLineQty = (key, rawQty) => {
    const qty = Math.max(1, parseInt(rawQty) || 1);
    setLines(prev => prev.map(l => {
      if (l._key !== key) return l;

      // Stock validation
      const product = getProduct(l.productId);
      if (product && qty > product.stockQuantity) {
        setErrors(e => ({ ...e, [`line_${key}`]: `Insufficient stock. Available: ${product.stockQuantity}` }));
      } else {
        setErrors(e => ({ ...e, [`line_${key}`]: '' }));
      }

      return { ...l, quantity: qty, subTotal: l.unitPrice * qty };
    }));
  };

  // ── Totals ─────────────────────────────────────────────────────────────────
  const subtotal = lines.reduce((s, l) => s + l.subTotal, 0);
  const tax = subtotal * VAT_RATE;
  const grandTotal = subtotal + tax;

  // ── Validate & Submit ──────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};

    if (!customerId && !(newCustomerMode && newCustomer.name.trim())) {
      errs.customer = 'Please select or create a customer.';
    }

    const validLines = lines.filter(l => l.productId);
    if (validLines.length === 0) {
      errs.lines = 'Add at least one product line item.';
    }

    lines.forEach(l => {
      if (!l.productId) return;
      const product = getProduct(l.productId);
      if (product && l.quantity > product.stockQuantity) {
        errs[`line_${l._key}`] = `Insufficient stock. Available: ${product.stockQuantity}`;
      }
    });

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    let finalCustomerId = customerId;

    // Create new customer on-the-fly
    if (newCustomerMode && newCustomer.name.trim()) {
      const id = `c${Date.now()}`;
      addCustomer({ id, ...newCustomer });
      finalCustomerId = id;
    }

    const invoiceItems = lines
      .filter(l => l.productId)
      .map(l => ({
        productId: l.productId,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        subTotal: l.subTotal,
      }));

    createInvoice({
      customerId: finalCustomerId,
      items: invoiceItems,
      subtotal,
      tax,
      totalAmount: grandTotal,
    });

    // Check if any items drop below 5 after this sale
    if (onLowStockAlert) {
      invoiceItems.forEach(item => {
        const p = getProduct(item.productId);
        if (p && (p.stockQuantity - item.quantity) < 5 && p.stockQuantity >= item.quantity) {
          onLowStockAlert(p.name);
        }
      });
    }

    addToast('Invoice created & stock updated!', 'success');
    onSuccess?.();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2 className="modal-title">Create New Invoice</h2>
          <button className="btn btn-secondary btn-icon" onClick={onClose}>
            <Trash2 size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Customer Selection */}
          <div style={{ background: '#1a1d27', borderRadius: '0.75rem', padding: '1rem', border: '1px solid #2d3148' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span className="form-label">Customer *</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setNewCustomerMode(m => !m)}
                id="toggle-new-customer"
              >
                <UserPlus size={13} />
                {newCustomerMode ? 'Select Existing' : 'New Customer'}
              </button>
            </div>

            {newCustomerMode ? (
              <div className="two-col-grid">
                <div className="form-group">
                  <input
                    id="new-customer-name"
                    className="form-input"
                    placeholder="Full Name"
                    value={newCustomer.name}
                    onChange={e => setNewCustomer(p => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <input
                    id="new-customer-phone"
                    className="form-input"
                    placeholder="Phone Number"
                    value={newCustomer.phone}
                    onChange={e => setNewCustomer(p => ({ ...p, phone: e.target.value }))}
                  />
                </div>
              </div>
            ) : (
              <div style={{ position: 'relative' }}>
                <select
                  id="customer-select"
                  className="form-input form-select"
                  value={customerId}
                  onChange={e => { setCustomerId(e.target.value); setErrors(p => ({ ...p, customer: '' })); }}
                >
                  <option value="">— Select a customer —</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>
                  ))}
                </select>
              </div>
            )}

            {errors.customer && (
              <span className="form-error" style={{ marginTop: '0.375rem' }}>
                <AlertCircle size={12} />{errors.customer}
              </span>
            )}
          </div>

          {/* Line Items */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.875rem' }}>
              <span className="form-label">Line Items *</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addLine} id="add-line-item">
                <Plus size={13} /> Add Item
              </button>
            </div>

            {errors.lines && (
              <div className="alert alert-error" style={{ marginBottom: '0.75rem' }}>
                <AlertCircle size={14} /> {errors.lines}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {lines.map((line, idx) => {
                const product = getProduct(line.productId);
                const hasStockError = Boolean(errors[`line_${line._key}`]);

                return (
                  <div key={line._key} style={{ background: '#1a1d27', border: `1px solid ${hasStockError ? '#ef4444' : '#2d3148'}`, borderRadius: '0.75rem', padding: '0.875rem' }}>
                    {/* Product selector */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 120px 130px 36px', gap: '0.75rem', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '0.6875rem', color: '#64748b', marginBottom: '0.3rem', fontWeight: 600, textTransform: 'uppercase' }}>Product</div>
                        <ProductSearch
                          products={products}
                          value={line.productId}
                          onChange={(pid) => updateLineProduct(line._key, pid)}
                        />
                      </div>

                      <div>
                        <div style={{ fontSize: '0.6875rem', color: '#64748b', marginBottom: '0.3rem', fontWeight: 600, textTransform: 'uppercase' }}>Qty</div>
                        <input
                          id={`line-qty-${idx}`}
                          type="number"
                          min="1"
                          max={product?.stockQuantity || 9999}
                          className={`form-input${hasStockError ? ' error' : ''}`}
                          value={line.quantity}
                          onChange={e => updateLineQty(line._key, e.target.value)}
                          disabled={!line.productId}
                        />
                      </div>

                      <div>
                        <div style={{ fontSize: '0.6875rem', color: '#64748b', marginBottom: '0.3rem', fontWeight: 600, textTransform: 'uppercase' }}>Unit Price</div>
                        <input
                          className="form-input"
                          value={line.unitPrice ? fmt(line.unitPrice) : '—'}
                          disabled
                        />
                      </div>

                      <div>
                        <div style={{ fontSize: '0.6875rem', color: '#64748b', marginBottom: '0.3rem', fontWeight: 600, textTransform: 'uppercase' }}>Subtotal</div>
                        <input
                          className="form-input"
                          value={line.subTotal ? fmt(line.subTotal) : '—'}
                          disabled
                          style={{ color: '#818cf8', fontWeight: 700 }}
                        />
                      </div>

                      <button
                        type="button"
                        className="btn btn-danger btn-sm btn-icon"
                        onClick={() => removeLine(line._key)}
                        disabled={lines.length === 1}
                        id={`remove-line-${idx}`}
                        style={{ alignSelf: 'flex-end', marginBottom: '0' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {/* Stock error */}
                    {hasStockError && (
                      <div className="alert alert-error" style={{ marginTop: '0.625rem', padding: '0.5rem 0.75rem' }}>
                        <AlertCircle size={13} />
                        {errors[`line_${line._key}`]}
                      </div>
                    )}

                    {/* Stock info */}
                    {product && !hasStockError && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        Available stock: <strong style={{ color: product.stockQuantity <= 10 ? '#f59e0b' : '#34d399' }}>{product.stockQuantity} units</strong>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Totals */}
          {subtotal > 0 && (
            <div className="totals-box">
              <div className="totals-row">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div className="totals-row">
                <span>VAT ({(VAT_RATE * 100).toFixed(0)}%)</span>
                <span>{fmt(tax)}</span>
              </div>
              <div className="totals-row grand-total">
                <span>Grand Total</span>
                <span>{fmt(grandTotal)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            id="create-invoice-submit"
            type="button"
            className="btn btn-success"
            onClick={handleSubmit}
          >
            <Plus size={16} /> Create Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
