import { useState, useMemo } from 'react';
import { Plus, Trash2, Download, FileText, Eye, Search } from 'lucide-react';
import { format } from 'date-fns';
import { useERP } from '../context/ERPContext';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import InvoiceForm from '../components/InvoiceForm';
import { generateInvoicePDF } from '../utils/pdfGenerator';

const fmt = (n) => `EGP ${Number(n).toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Invoices({ initialSearch = '', onLowStockAlert }) {
  const { invoices, deleteInvoice, getCustomer, getProduct } = useERP();
  const { addToast } = useToast();
  const { settings } = useSettings();

  const [search, setSearch] = useState(initialSearch);
  const [formOpen, setFormOpen] = useState(false);
  const [viewInvoice, setViewInvoice] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return invoices;
    return invoices.filter(inv => {
      const customer = getCustomer(inv.customerId);
      return (
        inv.id.toLowerCase().includes(q) ||
        customer?.name?.toLowerCase().includes(q)
      );
    });
  }, [invoices, search, getCustomer]);

  const handleDownloadPDF = (inv) => {
    generateInvoicePDF(inv, getProduct, getCustomer, settings);
    addToast(`${inv.id}.pdf downloaded!`, 'success');
  };

  const handleDelete = (inv) => {
    deleteInvoice(inv.id);
    addToast(`${inv.id} deleted.`, 'success');
    setDeleteConfirm(null);
    if (viewInvoice?.id === inv.id) setViewInvoice(null);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Sales Invoices</h1>
        <p className="page-subtitle">{invoices.length} total invoices · {filtered.length} shown</p>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '1rem' }}>
        <div className="topbar-search" style={{ width: '340px' }}>
          <Search size={15} color="#4b5563" />
          <input
            id="invoice-search"
            type="text"
            placeholder="Search by invoice ID or customer…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button
          id="create-invoice-btn"
          className="btn btn-primary"
          onClick={() => setFormOpen(true)}
        >
          <Plus size={16} /> New Invoice
        </button>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <FileText size={48} />
            <h3>No invoices found</h3>
            <p>Create your first invoice to get started.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>VAT</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(inv => {
                const customer = getCustomer(inv.customerId);
                return (
                  <tr key={inv.id} id={`invoice-row-${inv.id}`}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#818cf8' }}>
                        {inv.id}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: '#e2e8f0' }}>{customer?.name || '—'}</td>
                    <td style={{ color: '#64748b', fontSize: '0.8125rem' }}>
                      {format(new Date(inv.date), 'dd MMM yyyy, HH:mm')}
                    </td>
                    <td>
                      <span className="badge badge-blue">{inv.items.length} item{inv.items.length !== 1 ? 's' : ''}</span>
                    </td>
                    <td style={{ color: '#94a3b8' }}>{fmt(inv.subtotal)}</td>
                    <td style={{ color: '#64748b', fontSize: '0.8125rem' }}>{fmt(inv.tax)}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: '#34d399' }}>{fmt(inv.totalAmount)}</span>
                    </td>
                    <td>
                      <span className={`badge ${inv.status === 'paid' ? 'badge-green' : 'badge-yellow'}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          id={`view-invoice-${inv.id}`}
                          className="btn btn-secondary btn-sm btn-icon"
                          title="View Details"
                          onClick={() => setViewInvoice(inv)}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          id={`download-invoice-${inv.id}`}
                          className="btn btn-secondary btn-sm btn-icon"
                          title="Download PDF"
                          onClick={() => handleDownloadPDF(inv)}
                          style={{ color: '#818cf8' }}
                        >
                          <Download size={14} />
                        </button>
                        <button
                          id={`delete-invoice-${inv.id}`}
                          className="btn btn-danger btn-sm btn-icon"
                          title="Delete"
                          onClick={() => setDeleteConfirm(inv)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Form Modal */}
      {formOpen && (
      <InvoiceForm
          onClose={() => setFormOpen(false)}
          onSuccess={() => setFormOpen(false)}
          onLowStockAlert={onLowStockAlert}
        />
      )}

      {/* View Invoice Modal */}
      {viewInvoice && (
        <InvoiceDetailModal
          invoice={viewInvoice}
          getCustomer={getCustomer}
          getProduct={getProduct}
          onClose={() => setViewInvoice(null)}
          onDownload={() => handleDownloadPDF(viewInvoice)}
        />
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h2 className="modal-title" style={{ color: '#f87171' }}>Delete Invoice</h2>
            </div>
            <div className="modal-body">
              <div className="alert alert-error">
                Are you sure you want to delete invoice <strong>{deleteConfirm.id}</strong>? This action cannot be undone.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button id="confirm-delete-invoice" className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Invoice Detail Modal ─────────────────────────────────────────────────────
function InvoiceDetailModal({ invoice, getCustomer, getProduct, onClose, onDownload }) {
  const customer = getCustomer(invoice.customerId);
  const fmt = (n) => `EGP ${Number(n).toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{invoice.id}</h2>
            <div style={{ fontSize: '0.8125rem', color: '#64748b', marginTop: '0.25rem' }}>
              {format(new Date(invoice.date), 'dd MMMM yyyy, HH:mm')}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.625rem' }}>
            <button className="btn btn-primary btn-sm" onClick={onDownload} id="modal-download-pdf">
              <Download size={14} /> Download PDF
            </button>
            <button className="btn btn-secondary btn-icon" onClick={onClose}>
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          {/* Customer Info */}
          <div style={{ background: '#1a1d27', borderRadius: '0.75rem', padding: '1rem', border: '1px solid #2d3148' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.375rem', fontWeight: 600, textTransform: 'uppercase' }}>Billed To</div>
            <div style={{ fontWeight: 700, color: '#e2e8f0' }}>{customer?.name}</div>
            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{customer?.phone}</div>
          </div>

          {/* Line Items */}
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, i) => {
                  const product = getProduct(item.productId);
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight: 600, color: '#e2e8f0' }}>{product?.name || '—'}</td>
                      <td><span className="sku-tag">{product?.sku}</span></td>
                      <td>{item.quantity}</td>
                      <td>{fmt(item.unitPrice)}</td>
                      <td style={{ fontWeight: 700, color: '#818cf8' }}>{fmt(item.subTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="totals-box">
            <div className="totals-row"><span>Subtotal</span><span>{fmt(invoice.subtotal)}</span></div>
            <div className="totals-row"><span>VAT (14%)</span><span>{fmt(invoice.tax)}</span></div>
            <div className="totals-row grand-total"><span>Grand Total</span><span>{fmt(invoice.totalAmount)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
