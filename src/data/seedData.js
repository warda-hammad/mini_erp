// Initial seed data
export const INITIAL_PRODUCTS = [
  { id: 'p1', name: 'Mechanical Keyboard Pro', sku: 'MKB-001', price: 2499, stockQuantity: 45 },
  { id: 'p2', name: 'Wireless Mouse X200', sku: 'WMS-002', price: 899, stockQuantity: 120 },
  { id: 'p3', name: 'IPS Monitor 27"', sku: 'MON-003', price: 6999, stockQuantity: 18 },
  { id: 'p4', name: 'USB-C Hub 7-Port', sku: 'HUB-004', price: 549, stockQuantity: 75 },
  { id: 'p5', name: 'Laptop Stand Aluminum', sku: 'STD-005', price: 399, stockQuantity: 5 },
  { id: 'p6', name: 'Noise-Cancelling Headphones', sku: 'NCH-006', price: 3799, stockQuantity: 32 },
  { id: 'p7', name: 'Webcam HD 1080p', sku: 'WCM-007', price: 1199, stockQuantity: 60 },
  { id: 'p8', name: 'External SSD 1TB', sku: 'SSD-008', price: 1849, stockQuantity: 3 },
];

export const INITIAL_CUSTOMERS = [
  { id: 'c1', name: 'Ahmed Hassan', phone: '+20-111-234-5678' },
  { id: 'c2', name: 'Sara Mahmoud', phone: '+20-122-345-6789' },
  { id: 'c3', name: 'Mohamed Ali', phone: '+20-100-456-7890' },
  { id: 'c4', name: 'Fatima Ibrahim', phone: '+20-155-567-8901' },
  { id: 'c5', name: 'Omar Khaled', phone: '+20-128-678-9012' },
  { id: 'c6', name: 'Nour El-Din Tech LLC', phone: '+20-101-789-0123' },
  { id: 'c7', name: 'Cairo Digital Solutions', phone: '+20-109-890-1234' },
];

export const INITIAL_INVOICES = [
  {
    id: 'INV-0001',
    customerId: 'c1',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    items: [
      { productId: 'p1', quantity: 2, unitPrice: 2499, subTotal: 4998 },
      { productId: 'p4', quantity: 1, unitPrice: 549, subTotal: 549 },
    ],
    subtotal: 5547,
    tax: 778.58,
    totalAmount: 6325.58,
    status: 'paid',
  },
  {
    id: 'INV-0002',
    customerId: 'c3',
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
    items: [
      { productId: 'p3', quantity: 1, unitPrice: 6999, subTotal: 6999 },
      { productId: 'p7', quantity: 2, unitPrice: 1199, subTotal: 2398 },
    ],
    subtotal: 9397,
    tax: 1315.58,
    totalAmount: 10712.58,
    status: 'paid',
  },
  {
    id: 'INV-0003',
    customerId: 'c6',
    date: new Date(Date.now() - 3600000 * 5).toISOString(),
    items: [
      { productId: 'p6', quantity: 3, unitPrice: 3799, subTotal: 11397 },
    ],
    subtotal: 11397,
    tax: 1595.58,
    totalAmount: 12992.58,
    status: 'pending',
  },
];

export const VAT_RATE = 0.14; // 14% Egyptian VAT
export const LOW_STOCK_THRESHOLD = 10;
