import { useState, useRef, useEffect } from 'react';
import { Search, X, AlertCircle } from 'lucide-react';

/**
 * Live-search product dropdown
 * Props:
 *   products  – full product list
 *   value     – currently selected productId
 *   onChange  – callback(productId)
 *   disabled  – boolean
 */
export default function ProductSearch({ products, value, onChange, disabled }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const selected = products.find(p => p.id === value);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = products.filter(p => {
    const q = query.toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
  });

  const handleSelect = (p) => {
    onChange(p.id);
    setQuery('');
    setOpen(false);
  };

  const handleClear = () => {
    onChange('');
    setQuery('');
  };

  return (
    <div className="search-dropdown" ref={ref}>
      {selected ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: '#1a1d27',
          border: '1px solid #2d3148',
          borderRadius: '0.625rem',
          padding: '0.5rem 0.875rem',
          color: '#e2e8f0',
          fontSize: '0.875rem',
        }}>
          <span style={{ flex: 1, fontWeight: 500 }}>{selected.name}</span>
          <span className="sku-tag">{selected.sku}</span>
          {!disabled && (
            <button
              type="button"
              onClick={handleClear}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', padding: 0 }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="topbar-search" style={{ width: '100%' }}>
            <Search size={14} color="#4b5563" />
            <input
              type="text"
              placeholder="Search product by name or SKU…"
              value={query}
              onChange={e => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              disabled={disabled}
              style={{ background: 'transparent', border: 'none', outline: 'none', color: '#e2e8f0', fontSize: '0.875rem', width: '100%', fontFamily: 'inherit' }}
            />
          </div>
          {open && (
            <div className="dropdown-menu">
              {filtered.length === 0 ? (
                <div className="dropdown-item" style={{ color: '#4b5563', cursor: 'default' }}>
                  <AlertCircle size={14} /> No products found
                </div>
              ) : (
                filtered.map(p => (
                  <div
                    key={p.id}
                    className={`dropdown-item${p.stockQuantity === 0 ? ' disabled' : ''}`}
                    onClick={() => p.stockQuantity > 0 && handleSelect(p)}
                  >
                    <span>
                      {p.name}
                      {p.stockQuantity === 0 && <span style={{ color: '#ef4444', fontSize: '0.75rem', marginLeft: '0.5rem' }}>(Out of stock)</span>}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="sku-tag">{p.sku}</span>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Qty: {p.stockQuantity}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
