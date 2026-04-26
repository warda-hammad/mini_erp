import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Search, ArrowUpDown, ArrowUp, ArrowDown, Package } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { useToast } from '../context/ToastContext';
import ProductModal from '../components/ProductModal';

const fmt = (n) => `EGP ${Number(n).toLocaleString('en-EG', { minimumFractionDigits: 2 })}`;

const SORT_FIELDS = [
  { key: 'name', label: 'Name' },
  { key: 'price', label: 'Price' },
  { key: 'stockQuantity', label: 'Stock' },
];

export default function Inventory({ initialSearch = '', onLowStockAlert }) {
  const { products, deleteProduct } = useERP();
  const { addToast } = useToast();

  const [search, setSearch] = useState(initialSearch);
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return products
      .filter(p =>
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        let va = a[sortKey], vb = b[sortKey];
        if (typeof va === 'string') va = va.toLowerCase();
        if (typeof vb === 'string') vb = vb.toLowerCase();
        return sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
      });
  }, [products, search, sortKey, sortDir]);

  const getStockBadge = (qty) => {
    if (qty <= 0) return { cls: 'badge-red', label: 'Out of Stock' };
    if (qty <= 5) return { cls: 'badge-red', label: 'Critical' };
    if (qty <= 10) return { cls: 'badge-yellow', label: 'Low Stock' };
    return { cls: 'badge-green', label: 'In Stock' };
  };

  const SortIcon = ({ field }) => {
    if (sortKey !== field) return <ArrowUpDown size={13} />;
    return sortDir === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />;
  };

  const handleDelete = (product) => {
    deleteProduct(product.id);
    addToast(`"${product.name}" removed from inventory.`, 'success');
    setDeleteConfirm(null);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Inventory Management</h1>
        <p className="page-subtitle">{products.length} products tracked · {filtered.length} shown</p>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '1rem' }}>
        <div className="topbar-search" style={{ width: '340px' }}>
          <Search size={15} color="#4b5563" />
          <input
            id="inventory-search"
            type="text"
            placeholder="Search by name or SKU…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button
          id="add-product-btn"
          className="btn btn-primary"
          onClick={() => { setEditProduct(null); setModalOpen(true); }}
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <Package size={48} />
            <h3>No products found</h3>
            <p>Try adjusting your search or add a new product.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                {SORT_FIELDS.map(f => (
                  <th
                    key={f.key}
                    id={`sort-${f.key}`}
                    className={`sortable${sortKey === f.key ? ' sorted' : ''}`}
                    onClick={() => handleSort(f.key)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                      {f.label} <SortIcon field={f.key} />
                    </div>
                  </th>
                ))}
                <th>SKU</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, idx) => {
                const badge = getStockBadge(p.stockQuantity);
                return (
                  <tr key={p.id} id={`product-row-${p.id}`}>
                    <td style={{ color: '#4b5563', width: '40px' }}>{idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#f1f5f9' }}>{p.name}</div>
                    </td>
                    <td style={{ fontWeight: 600, color: '#818cf8' }}>{fmt(p.price)}</td>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: p.stockQuantity <= 10 ? '#f87171' : '#e2e8f0' }}>
                        {p.stockQuantity}
                        <span style={{ fontSize: '0.75rem', fontWeight: 400, color: '#64748b', marginLeft: '0.25rem' }}>units</span>
                      </div>
                    </td>
                    <td><span className="sku-tag">{p.sku}</span></td>
                    <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          id={`edit-product-${p.id}`}
                          className="btn btn-secondary btn-sm btn-icon"
                          title="Edit"
                          onClick={() => { setEditProduct(p); setModalOpen(true); }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          id={`delete-product-${p.id}`}
                          className="btn btn-danger btn-sm btn-icon"
                          title="Delete"
                          onClick={() => setDeleteConfirm(p)}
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

      {/* Product Modal */}
      {modalOpen && (
        <ProductModal
          product={editProduct}
          onClose={() => { setModalOpen(false); setEditProduct(null); }}
          onLowStockAlert={onLowStockAlert}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h2 className="modal-title" style={{ color: '#f87171' }}>Delete Product</h2>
              <button className="btn btn-secondary btn-icon" onClick={() => setDeleteConfirm(null)}>
                <Trash2 size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert alert-error">
                <span>
                  Are you sure you want to delete <strong>{deleteConfirm.name}</strong>?
                  This action cannot be undone.
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button id="confirm-delete-product" className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
