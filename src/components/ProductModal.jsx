import { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { useToast } from '../context/ToastContext';

const EMPTY = { name: '', sku: '', price: '', stockQuantity: '' };

export default function ProductModal({ product, onClose, onLowStockAlert }) {
  const { addProduct, updateProduct } = useERP();
  const { addToast } = useToast();
  const isEditing = Boolean(product);

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        sku: product.sku,
        price: product.price,
        stockQuantity: product.stockQuantity,
      });
    }
  }, [product]);

  const set = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required.';
    if (!form.sku.trim()) errs.sku = 'SKU is required.';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Enter a valid price.';
    if (form.stockQuantity === '' || Number(form.stockQuantity) < 0) errs.stockQuantity = 'Enter a valid quantity.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const data = {
      ...(isEditing ? { id: product.id } : {}),
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
    };
    if (isEditing) {
      updateProduct(data);
      addToast('Product updated successfully.', 'success');
    } else {
      addProduct(data);
      addToast('Product added to inventory.', 'success');
    }
    // Trigger low-stock notification if quantity is below 5
    if (data.stockQuantity < 5 && onLowStockAlert) {
      onLowStockAlert(data.name);
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEditing ? 'Edit Product' : 'Add New Product'}</h2>
          <button className="btn btn-secondary btn-icon" onClick={onClose} id="modal-close-product">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Name */}
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input
                id="product-name"
                className={`form-input${errors.name ? ' error' : ''}`}
                placeholder="e.g. Mechanical Keyboard Pro"
                value={form.name}
                onChange={set('name')}
              />
              {errors.name && (
                <span className="form-error"><AlertCircle size={12} />{errors.name}</span>
              )}
            </div>

            {/* SKU */}
            <div className="form-group">
              <label className="form-label">SKU (Stock Keeping Unit) *</label>
              <input
                id="product-sku"
                className={`form-input${errors.sku ? ' error' : ''}`}
                placeholder="e.g. MKB-001"
                value={form.sku}
                onChange={set('sku')}
              />
              {errors.sku && (
                <span className="form-error"><AlertCircle size={12} />{errors.sku}</span>
              )}
            </div>

            {/* Price & Stock */}
            <div className="two-col-grid">
              <div className="form-group">
                <label className="form-label">Unit Price (EGP) *</label>
                <input
                  id="product-price"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`form-input${errors.price ? ' error' : ''}`}
                  placeholder="0.00"
                  value={form.price}
                  onChange={set('price')}
                />
                {errors.price && (
                  <span className="form-error"><AlertCircle size={12} />{errors.price}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Stock Quantity *</label>
                <input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  className={`form-input${errors.stockQuantity ? ' error' : ''}`}
                  placeholder="0"
                  value={form.stockQuantity}
                  onChange={set('stockQuantity')}
                />
                {errors.stockQuantity && (
                  <span className="form-error"><AlertCircle size={12} />{errors.stockQuantity}</span>
                )}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" id="product-submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
