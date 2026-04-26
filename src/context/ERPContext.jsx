import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { INITIAL_PRODUCTS, INITIAL_CUSTOMERS, INITIAL_INVOICES } from '../data/seedData';

const ERPContext = createContext(null);

// ─── Helpers ────────────────────────────────────────────────────────────────
const loadFromStorage = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
};

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('LocalStorage save failed:', e);
  }
};

// ─── Reducer ────────────────────────────────────────────────────────────────
function erpReducer(state, action) {
  switch (action.type) {
    // PRODUCTS
    case 'ADD_PRODUCT': {
      const newProduct = { ...action.payload, id: `p${Date.now()}` };
      return { ...state, products: [...state.products, newProduct] };
    }
    case 'UPDATE_PRODUCT': {
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.payload.id ? { ...p, ...action.payload } : p
        ),
      };
    }
    case 'DELETE_PRODUCT': {
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.payload),
      };
    }
    case 'DEDUCT_STOCK': {
      // payload: array of { productId, quantity }
      return {
        ...state,
        products: state.products.map(p => {
          const deduction = action.payload.find(d => d.productId === p.id);
          if (deduction) {
            return { ...p, stockQuantity: p.stockQuantity - deduction.quantity };
          }
          return p;
        }),
      };
    }

    // CUSTOMERS
    case 'ADD_CUSTOMER': {
      const newCustomer = { ...action.payload, id: `c${Date.now()}` };
      return { ...state, customers: [...state.customers, newCustomer] };
    }

    // INVOICES
    case 'ADD_INVOICE': {
      const invoice = {
        ...action.payload,
        id: `INV-${String(state.invoices.length + 1).padStart(4, '0')}`,
        date: new Date().toISOString(),
        status: 'pending',
      };
      return { ...state, invoices: [invoice, ...state.invoices] };
    }
    case 'DELETE_INVOICE': {
      return {
        ...state,
        invoices: state.invoices.filter(inv => inv.id !== action.payload),
      };
    }

    // RESET
    case 'RESET_DATA':
      return {
        products: INITIAL_PRODUCTS,
        customers: INITIAL_CUSTOMERS,
        invoices: INITIAL_INVOICES,
      };

    default:
      return state;
  }
}

// ─── Provider ────────────────────────────────────────────────────────────────
export function ERPProvider({ children, onNotify }) {
  const [state, dispatch] = useReducer(erpReducer, null, () => ({
    products: loadFromStorage('erp_products', INITIAL_PRODUCTS),
    customers: loadFromStorage('erp_customers', INITIAL_CUSTOMERS),
    invoices: loadFromStorage('erp_invoices', INITIAL_INVOICES),
  }));

  // Persist to localStorage on every state change
  useEffect(() => {
    saveToStorage('erp_products', state.products);
  }, [state.products]);

  useEffect(() => {
    saveToStorage('erp_customers', state.customers);
  }, [state.customers]);

  useEffect(() => {
    saveToStorage('erp_invoices', state.invoices);
  }, [state.invoices]);

  // ── Actions ──
  const addProduct = useCallback((data) => dispatch({ type: 'ADD_PRODUCT', payload: data }), []);
  const updateProduct = useCallback((data) => dispatch({ type: 'UPDATE_PRODUCT', payload: data }), []);
  const deleteProduct = useCallback((id) => dispatch({ type: 'DELETE_PRODUCT', payload: id }), []);

  const addCustomer = useCallback((data) => dispatch({ type: 'ADD_CUSTOMER', payload: data }), []);

  const createInvoice = useCallback((invoiceData) => {
    // Deduct stock first
    dispatch({ type: 'DEDUCT_STOCK', payload: invoiceData.items.map(i => ({ productId: i.productId, quantity: i.quantity })) });
    dispatch({ type: 'ADD_INVOICE', payload: invoiceData });

    // Notify: new invoice
    if (onNotify) {
      const invNum = `INV-${String((invoiceData._invoiceCount || 0) + 1).padStart(4, '0')}`;
      onNotify({
        type: 'invoice',
        title: 'Invoice Created',
        message: `A new invoice was generated successfully.`,
        page: 'invoices',
      });

      // Check for low stock after deduction
      invoiceData.items.forEach(item => {
        // We'll handle this via a separate effect since we don't have updated state here
      });
    }
  }, [onNotify]);

  const deleteInvoice = useCallback((id) => dispatch({ type: 'DELETE_INVOICE', payload: id }), []);
  const resetData = useCallback(() => dispatch({ type: 'RESET_DATA' }), []);

  // ── Derived data ──
  const getProduct = useCallback((id) => state.products.find(p => p.id === id), [state.products]);
  const getCustomer = useCallback((id) => state.customers.find(c => c.id === id), [state.customers]);

  const totalRevenue = state.invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const lowStockProducts = state.products.filter(p => p.stockQuantity < 5);
  const recentInvoices = [...state.invoices].slice(0, 5);

  return (
    <ERPContext.Provider value={{
      products: state.products,
      customers: state.customers,
      invoices: state.invoices,
      totalRevenue,
      lowStockProducts,
      recentInvoices,
      addProduct,
      updateProduct,
      deleteProduct,
      addCustomer,
      createInvoice,
      deleteInvoice,
      resetData,
      getProduct,
      getCustomer,
    }}>
      {children}
    </ERPContext.Provider>
  );
}

export const useERP = () => {
  const ctx = useContext(ERPContext);
  if (!ctx) throw new Error('useERP must be used within ERPProvider');
  return ctx;
};
