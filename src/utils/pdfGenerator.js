import { format } from 'date-fns';
import jsPDF from 'jspdf';

const fmt = (n, currency) => `${currency || 'EGP'} ${Number(n).toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * Generates a professional PDF invoice using jsPDF
 * @param {Object} invoice  – the invoice object
 * @param {Function} getProduct  – lookup function
 * @param {Function} getCustomer – lookup function
 * @param {Object} settings – optional global settings (company info, tax rate)
 */
export function generateInvoicePDF(invoice, getProduct, getCustomer, settings = {}) {
  const companyName = settings.companyName || 'NexERP Solutions';
  const companyAddress = settings.address || 'Cairo, Egypt';
  const taxId = settings.taxId || '';
  const VAT = (settings.taxRate || 14) / 100;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const margin = 40;
  let y = margin;

  // ── Header background ────────────────────────────────────────────────────
  doc.setFillColor(19, 21, 31);      // #13151f
  doc.rect(0, 0, W, 110, 'F');

  // Logo / Brand
  doc.setFillColor(99, 102, 241);
  doc.roundedRect(margin, y + 8, 36, 36, 6, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('N', margin + 11, y + 32);

  doc.setFontSize(20);
  doc.text(companyName, margin + 48, y + 30);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Mini ERP System · ${companyAddress}${taxId ? ` · TaxID: ${taxId}` : ''}`, margin + 48, y + 48);

  // INVOICE title (right)
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('INVOICE', W - margin, y + 30, { align: 'right' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(165, 180, 252);
  doc.text(invoice.id, W - margin, y + 48, { align: 'right' });

  y = 130;

  // ── Meta Info ─────────────────────────────────────────────────────────────
  doc.setFillColor(26, 29, 39);
  doc.roundedRect(margin, y, W - margin * 2, 80, 6, 6, 'F');

  const customer = getCustomer(invoice.customerId);

  // Left: Billed To
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('BILLED TO', margin + 16, y + 20);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(241, 245, 249);
  doc.text(customer?.name || 'Unknown Customer', margin + 16, y + 38);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(customer?.phone || '-', margin + 16, y + 54);

  // Right: Dates
  const colX = W / 2 + 20;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('INVOICE DATE', colX, y + 20);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(241, 245, 249);
  doc.text(format(new Date(invoice.date), 'dd MMM yyyy'), colX, y + 35);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('STATUS', colX, y + 52);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(52, 211, 153);
  doc.text('PENDING', colX, y + 65);

  y += 100;

  // ── Line Items Table ───────────────────────────────────────────────────────
  // Header
  doc.setFillColor(30, 34, 53);
  doc.rect(margin, y, W - margin * 2, 28, 'F');

  const cols = {
    num: margin + 8,
    product: margin + 28,
    sku: margin + 230,
    qty: margin + 310,
    unit: margin + 370,
    sub: W - margin - 8,
  };

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('#', cols.num, y + 18);
  doc.text('PRODUCT', cols.product, y + 18);
  doc.text('SKU', cols.sku, y + 18);
  doc.text('QTY', cols.qty, y + 18);
  doc.text('UNIT PRICE', cols.unit, y + 18);
  doc.text('SUBTOTAL', cols.sub, y + 18, { align: 'right' });

  y += 28;

  invoice.items.forEach((item, idx) => {
    const product = getProduct(item.productId);
    const rowBg = idx % 2 === 0 ? [19, 21, 31] : [22, 25, 36];
    doc.setFillColor(...rowBg);
    doc.rect(margin, y, W - margin * 2, 28, 'F');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(String(idx + 1), cols.num, y + 18);

    doc.setTextColor(225, 232, 240);
    doc.setFont('helvetica', 'bold');
    doc.text(product?.name || `Product #${idx + 1}`, cols.product, y + 18);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(99, 102, 241);
    doc.text(product?.sku || '-', cols.sku, y + 18);

    doc.setTextColor(148, 163, 184);
    doc.text(String(item.quantity), cols.qty, y + 18);
    doc.text(fmt(item.unitPrice), cols.unit, y + 18);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(225, 232, 240);
    doc.text(fmt(item.subTotal), cols.sub, y + 18, { align: 'right' });

    y += 28;
  });

  y += 16;

  // ── Totals ────────────────────────────────────────────────────────────────
  const totalsX = W - margin - 180;
  const totalsW = 180;

  doc.setFillColor(26, 29, 39);
  doc.roundedRect(totalsX, y, totalsW, 100, 6, 6, 'F');

  const drawTotalsRow = (label, value, isTotal = false) => {
    doc.setFontSize(isTotal ? 11 : 9);
    doc.setFont('helvetica', isTotal ? 'bold' : 'normal');
    doc.setTextColor(isTotal ? 241 : 148, isTotal ? 245 : 163, isTotal ? 249 : 184);
    doc.text(label, totalsX + 12, y + 20);
    doc.setTextColor(isTotal ? 165 : 225, isTotal ? 180 : 232, isTotal ? 252 : 240);
    doc.text(value, totalsX + totalsW - 12, y + 20, { align: 'right' });
    y += 24;
  };

  drawTotalsRow('Subtotal', fmt(invoice.subtotal));
  drawTotalsRow(`VAT (${(VAT * 100).toFixed(0)}%)`, fmt(invoice.tax));

  // Divider
  doc.setDrawColor(45, 49, 72);
  doc.line(totalsX + 8, y + 4, totalsX + totalsW - 8, y + 4);
  y += 12;

  drawTotalsRow('Grand Total', fmt(invoice.totalAmount), true);

  // ── Footer ────────────────────────────────────────────────────────────────
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFillColor(19, 21, 31);
  doc.rect(0, pageH - 50, W, 50, 'F');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(75, 85, 99);
  doc.text('Thank you for your business! · NexERP System · Generated automatically', W / 2, pageH - 22, { align: 'center' });

  doc.save(`${invoice.id}.pdf`);
}
