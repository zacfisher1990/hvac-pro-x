// src/features/invoices/generateInvoicePDF.js
import { Platform, Alert } from 'react-native';

// Conditional imports for native-only modules
let Print = null;
let Sharing = null;
let FileSystem = null;

if (Platform.OS !== 'web') {
  Print = require('expo-print');
  Sharing = require('expo-sharing');
  FileSystem = require('expo-file-system/legacy');
}

/**
 * Generates HTML content for the invoice PDF
 */
const generateInvoiceHTML = (invoice, userInfo = {}) => {
  // Handle date formatting
  const invoiceDate = invoice.date 
    ? new Date(invoice.date).toLocaleDateString()
    : new Date().toLocaleDateString();

  // Calculate line items total
  const lineItems = invoice.lineItems || [];
  const calculateTotal = () => {
    if (invoice.total) return parseFloat(invoice.total);
    if (invoice.amount) return parseFloat(invoice.amount);
    return lineItems.reduce((sum, item) => {
      return sum + ((item.quantity || 1) * (item.rate || 0));
    }, 0);
  };
  const total = calculateTotal();

  // Generate line items rows
  const lineItemsRows = lineItems.map((item) => {
    const amount = (item.quantity || 1) * (item.rate || 0);
    return `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.description || ''}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity || 1}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${parseFloat(item.rate || 0).toFixed(2)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${amount.toFixed(2)}</td>
      </tr>
    `;
  }).join('');

  // Status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return '#10b981';
      case 'Pending': return '#f59e0b';
      case 'Overdue': return '#ef4444';
      default: return '#6b7280';
    }
  };
  const statusColor = getStatusColor(invoice.status);

  // Notes section
  const notesSection = invoice.notes ? `
    <div style="margin-top: 30px;">
      <h3 style="color: #1f2937; font-size: 14px; margin-bottom: 10px; font-weight: 600;">Notes</h3>
      <p style="color: #6b7280; font-size: 13px; line-height: 1.5; background: #f9fafb; padding: 12px; border-radius: 6px; margin: 0;">
        ${invoice.notes}
      </p>
    </div>
  ` : '';

  // Payment instructions section
  const paymentSection = (invoice.paymentInstructions || userInfo.paymentInstructions) ? `
    <div style="margin-top: 20px;">
      <h3 style="color: #1f2937; font-size: 14px; margin-bottom: 10px; font-weight: 600;">Payment Instructions</h3>
      <p style="color: #6b7280; font-size: 12px; line-height: 1.5; margin: 0;">
        ${invoice.paymentInstructions || userInfo.paymentInstructions}
      </p>
    </div>
  ` : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invoice ${invoice.invoiceNumber || ''}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: #1f2937;
          font-size: 14px;
          line-height: 1.5;
        }
        .container { max-width: 800px; margin: 0 auto; padding: 40px; }
        .header {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
          padding: 30px 40px;
          margin: -40px -40px 30px -40px;
        }
        .company-name { font-size: 22px; font-weight: 700; margin-bottom: 5px; }
        .company-contact { font-size: 13px; opacity: 0.9; }
        .invoice-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 25px;
        }
        .invoice-title { font-size: 28px; font-weight: 700; color: #1f2937; }
        .invoice-number { font-size: 14px; font-weight: 600; color: #1f2937; }
        .invoice-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e5e7eb;
        }
        .bill-to { flex: 1; }
        .invoice-details { text-align: right; }
        .label {
          font-size: 11px;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 3px;
        }
        .value { font-size: 14px; color: #1f2937; font-weight: 500; }
        .status-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          color: white;
        }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th {
          background: #f9fafb;
          padding: 12px;
          text-align: left;
          font-weight: 600;
          font-size: 13px;
          color: #1f2937;
        }
        th:nth-child(2), th:nth-child(3), th:nth-child(4) { text-align: center; }
        th:last-child { text-align: right; }
        .total-section {
          margin-top: 20px;
          padding-top: 15px;
          border-top: 2px solid #1f2937;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 20px;
        }
        .total-label { font-size: 14px; font-weight: 600; color: #1f2937; }
        .total-value { font-size: 24px; font-weight: 700; color: #3b82f6; }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          text-align: center;
          color: #6b7280;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <div class="company-name">${userInfo.businessName || 'Your Business Name'}</div>
          <div class="company-contact">${userInfo.email || ''}</div>
          <div class="company-contact">${userInfo.phone || ''}</div>
        </div>

        <!-- Invoice Title -->
        <div class="invoice-header">
          <div class="invoice-title">INVOICE</div>
          <div class="invoice-number">#${invoice.invoiceNumber || 'N/A'}</div>
        </div>

        <!-- Invoice Meta -->
        <div class="invoice-meta">
          <div class="bill-to">
            <div class="label">Bill To</div>
            <div class="value">${invoice.clientName || invoice.client || 'Client Name'}</div>
            ${invoice.clientEmail ? `<div style="color: #6b7280; font-size: 13px;">${invoice.clientEmail}</div>` : ''}
            ${invoice.clientPhone ? `<div style="color: #6b7280; font-size: 13px;">${invoice.clientPhone}</div>` : ''}
            ${invoice.clientAddress ? `<div style="color: #6b7280; font-size: 13px;">${invoice.clientAddress}</div>` : ''}
          </div>
          <div class="invoice-details">
            <div style="margin-bottom: 8px;">
              <div class="label">Invoice Date</div>
              <div class="value">${invoiceDate}</div>
            </div>
            <div style="margin-bottom: 8px;">
              <div class="label">Due Date</div>
              <div class="value">${invoice.dueDate || 'Upon Receipt'}</div>
            </div>
            <div>
              <div class="label">Status</div>
              <span class="status-badge" style="background-color: ${statusColor};">
                ${invoice.status || 'Pending'}
              </span>
            </div>
          </div>
        </div>

        <!-- Line Items Table -->
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Rate</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${lineItemsRows}
          </tbody>
        </table>

        <!-- Total -->
        <div class="total-section">
          <span class="total-label">TOTAL:</span>
          <span class="total-value">$${total.toFixed(2)}</span>
        </div>

        <!-- Notes -->
        ${notesSection}

        <!-- Payment Instructions -->
        ${paymentSection}

        <!-- Footer -->
        <div class="footer">
          Thank you for your business!
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Check if we're on a native platform that supports PDF generation
 */
export const isPDFSupported = () => {
  return Platform.OS !== 'web' && Print !== null;
};

/**
 * Generates a PDF from the invoice and returns the file URI
 * Only works on iOS/Android
 */
export const generateInvoicePDF = async (invoice, userInfo = {}) => {
  if (Platform.OS === 'web') {
    throw new Error('PDF generation is not supported in the browser. Please use the mobile app or use the Email option.');
  }
  
  if (!Print || !Print.printToFileAsync) {
    throw new Error('expo-print is not available. Please run: npx expo install expo-print');
  }

  try {
    console.log('Starting invoice PDF generation...');
    const html = generateInvoiceHTML(invoice, userInfo);
    
    const result = await Print.printToFileAsync({ html });
    
    if (!result || !result.uri) {
      throw new Error('PDF generation failed - no file URI returned');
    }
    
    console.log('PDF generated at:', result.uri);
    
    // Move to documents directory with proper filename
    const filename = `Invoice-${invoice.invoiceNumber || 'draft'}.pdf`;
    const newUri = `${FileSystem.documentDirectory}${filename}`;
    
    // Delete existing file if present
    const existingFile = await FileSystem.getInfoAsync(newUri);
    if (existingFile.exists) {
      await FileSystem.deleteAsync(newUri, { idempotent: true });
    }
    
    await FileSystem.moveAsync({
      from: result.uri,
      to: newUri
    });
    
    return newUri;
  } catch (error) {
    console.error('Error generating invoice PDF:', error);
    throw error;
  }
};

/**
 * Share the invoice PDF (native only)
 */
export const shareInvoicePDF = async (invoice, userInfo = {}) => {
  if (Platform.OS === 'web') {
    throw new Error('Sharing is not supported in the browser. Use the Email option.');
  }
  
  const pdfUri = await generateInvoicePDF(invoice, userInfo);
  
  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    Alert.alert('Sharing Not Available', 'Sharing is not available on this device.');
    return;
  }
  
  await Sharing.shareAsync(pdfUri, {
    mimeType: 'application/pdf',
    dialogTitle: `Share Invoice ${invoice.invoiceNumber || ''}`,
    UTI: 'com.adobe.pdf'
  });
};

/**
 * Print the invoice directly (native only)
 */
export const printInvoicePDF = async (invoice, userInfo = {}) => {
  if (Platform.OS === 'web') {
    // On web, open print dialog with HTML
    const html = generateInvoiceHTML(invoice, userInfo);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
    return;
  }
  
  if (!Print || !Print.printAsync) {
    throw new Error('expo-print is not available');
  }
  
  const html = generateInvoiceHTML(invoice, userInfo);
  await Print.printAsync({ html });
};

/**
 * Get the HTML for the invoice (useful for web/email)
 */
export const getInvoiceHTML = (invoice, userInfo = {}) => {
  return generateInvoiceHTML(invoice, userInfo);
};

export default {
  generateInvoicePDF,
  shareInvoicePDF,
  printInvoicePDF,
  getInvoiceHTML,
  isPDFSupported
};