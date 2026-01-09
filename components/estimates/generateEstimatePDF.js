// src/features/estimates/generateEstimatePDF.js
import { Platform, Alert } from 'react-native';

// Conditional imports for native-only modules
let Print = null;
let Sharing = null;
let FileSystem = null;

// Only import native modules on iOS/Android
if (Platform.OS !== 'web') {
  Print = require('expo-print');
  Sharing = require('expo-sharing');
  FileSystem = require('expo-file-system/legacy');
}

/**
 * Generates HTML content for the estimate PDF
 */
const generateEstimateHTML = (estimate, userInfo = {}) => {
  // Handle Firestore timestamp
  const estimateDate = estimate.createdAt?.seconds 
    ? new Date(estimate.createdAt.seconds * 1000)
    : estimate.createdAt 
      ? new Date(estimate.createdAt)
      : new Date();

  // Calculate valid until date (30 days from creation)
  const validUntilDate = new Date(estimateDate);
  validUntilDate.setDate(validUntilDate.getDate() + 30);

  // Calculate labor total if applicable
  const laborTotal = (estimate.laborHours && estimate.laborRate) 
    ? estimate.laborHours * estimate.laborRate 
    : 0;

  // Generate materials rows
  const materialsRows = estimate.materials && estimate.materials.length > 0
    ? estimate.materials.map((material) => {
        const materialTotal = (material.quantity || 1) * (material.cost || 0);
        return `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${material.name || ''}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: center;">${material.quantity || 1}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${parseFloat(material.cost || 0).toFixed(2)}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${materialTotal.toFixed(2)}</td>
          </tr>
        `;
      }).join('')
    : '';

  // Generate labor section HTML
  const laborSection = (estimate.laborHours && estimate.laborRate) ? `
    <div style="margin-bottom: 20px;">
      <h3 style="color: #1f2937; font-size: 14px; margin-bottom: 10px; font-weight: 600;">Labor</h3>
      <div style="display: flex; justify-content: space-between; padding: 10px; background: #f9fafb; border-radius: 6px;">
        <span style="color: #6b7280;">${estimate.laborHours} hours × $${parseFloat(estimate.laborRate).toFixed(2)}/hr</span>
        <span style="color: #1f2937; font-weight: 600;">$${laborTotal.toFixed(2)}</span>
      </div>
    </div>
  ` : '';

  // Generate materials section HTML
  const materialsSection = estimate.materials && estimate.materials.length > 0 ? `
    <div style="margin-bottom: 20px;">
      <h3 style="color: #1f2937; font-size: 14px; margin-bottom: 10px; font-weight: 600;">Materials</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="background: #f9fafb;">
            <th style="padding: 10px; text-align: left; font-weight: 600; color: #1f2937;">Material</th>
            <th style="padding: 10px; text-align: center; font-weight: 600; color: #1f2937;">Qty</th>
            <th style="padding: 10px; text-align: right; font-weight: 600; color: #1f2937;">Cost</th>
            <th style="padding: 10px; text-align: right; font-weight: 600; color: #1f2937;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${materialsRows}
        </tbody>
      </table>
    </div>
  ` : '';

  // Generate notes section HTML
  const notesSection = estimate.notes ? `
    <div style="margin-bottom: 20px;">
      <h3 style="color: #1f2937; font-size: 14px; margin-bottom: 10px; font-weight: 600;">Notes</h3>
      <p style="color: #6b7280; font-size: 13px; line-height: 1.5; background: #f9fafb; padding: 12px; border-radius: 6px; margin: 0;">
        ${estimate.notes}
      </p>
    </div>
  ` : '';

  // Generate terms section HTML
  const termsSection = (estimate.terms || userInfo.estimateTerms) ? `
    <div style="margin-bottom: 20px;">
      <h3 style="color: #1f2937; font-size: 14px; margin-bottom: 10px; font-weight: 600;">Terms & Conditions</h3>
      <p style="color: #6b7280; font-size: 12px; line-height: 1.5; margin: 0;">
        ${estimate.terms || userInfo.estimateTerms}
      </p>
    </div>
  ` : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Estimate ${estimate.estimateNumber || ''}</title>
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
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          padding: 30px 40px;
          margin: -40px -40px 30px -40px;
        }
        .company-name { font-size: 22px; font-weight: 700; margin-bottom: 5px; }
        .company-contact { font-size: 13px; opacity: 0.9; }
        .estimate-title {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 25px;
        }
        .estimate-label { font-size: 28px; font-weight: 700; color: #1f2937; }
        .estimate-number { font-size: 14px; font-weight: 600; color: #1f2937; }
        .estimate-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 25px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e5e7eb;
        }
        .info-label {
          font-size: 11px;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 3px;
        }
        .info-value { font-size: 14px; color: #1f2937; font-weight: 500; }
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
        <div class="header">
          <div class="company-name">${userInfo.businessName || 'Your Business Name'}</div>
          <div class="company-contact">${userInfo.email || ''}</div>
          <div class="company-contact">${userInfo.phone || ''}</div>
        </div>

        <div class="estimate-title">
          <div class="estimate-label">ESTIMATE</div>
          ${estimate.estimateNumber ? `<div class="estimate-number">#${estimate.estimateNumber}</div>` : ''}
        </div>

        <div class="estimate-info">
          <div>
            <div class="info-label">Estimate Name</div>
            <div class="info-value">${estimate.name || 'Untitled Estimate'}</div>
            ${estimate.clientName ? `
              <div style="margin-top: 10px;">
                <div class="info-label">Client</div>
                <div class="info-value">${estimate.clientName}</div>
              </div>
            ` : ''}
          </div>
          <div style="text-align: right;">
            <div style="margin-bottom: 8px;">
              <div class="info-label">Estimate Date</div>
              <div class="info-value">${estimateDate.toLocaleDateString()}</div>
            </div>
            <div>
              <div class="info-label">Valid Until</div>
              <div class="info-value">${validUntilDate.toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        ${laborSection}
        ${materialsSection}
        ${notesSection}
        ${termsSection}

        <div class="total-section">
          <span class="total-label">TOTAL ESTIMATE:</span>
          <span class="total-value">$${parseFloat(estimate.total || 0).toFixed(2)}</span>
        </div>

        <div class="footer">
          Thank you for considering our services!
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
 * Generates a PDF from the estimate and returns the file URI
 * Only works on iOS/Android - throws error on web
 */
export const generateEstimatePDF = async (estimate, userInfo = {}) => {
  if (Platform.OS === 'web') {
    throw new Error('PDF generation is not supported in the browser. Please use the mobile app or use the Email option which sends via our server.');
  }
  
  if (!Print || !Print.printToFileAsync) {
    throw new Error('expo-print is not available. Please run: npx expo install expo-print');
  }

  try {
    console.log('Starting PDF generation...');
    const html = generateEstimateHTML(estimate, userInfo);
    
    const result = await Print.printToFileAsync({ html });
    
    if (!result || !result.uri) {
      throw new Error('PDF generation failed - no file URI returned');
    }
    
    console.log('PDF generated at:', result.uri);
    
    // Move to documents directory with proper filename
    const filename = `Estimate-${estimate.estimateNumber || 'draft'}.pdf`;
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
    console.error('Error generating PDF:', error);
    throw error;
  }
};

/**
 * Share the estimate PDF (native only)
 */
export const shareEstimatePDF = async (estimate, userInfo = {}) => {
  if (Platform.OS === 'web') {
    throw new Error('Sharing is not supported in the browser. Please use the Email option.');
  }
  
  const pdfUri = await generateEstimatePDF(estimate, userInfo);
  
  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    Alert.alert('Sharing Not Available', 'Sharing is not available on this device.');
    return;
  }
  
  await Sharing.shareAsync(pdfUri, {
    mimeType: 'application/pdf',
    dialogTitle: `Share Estimate ${estimate.estimateNumber || ''}`,
    UTI: 'com.adobe.pdf'
  });
};

/**
 * Print the estimate directly (native only)
 */
export const printEstimatePDF = async (estimate, userInfo = {}) => {
  if (Platform.OS === 'web') {
    // On web, open print dialog with HTML
    const html = generateEstimateHTML(estimate, userInfo);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
    return;
  }
  
  if (!Print || !Print.printAsync) {
    throw new Error('expo-print is not available');
  }
  
  const html = generateEstimateHTML(estimate, userInfo);
  await Print.printAsync({ html });
};

/**
 * Get the HTML for the estimate (useful for web/email)
 */
export const getEstimateHTML = (estimate, userInfo = {}) => {
  return generateEstimateHTML(estimate, userInfo);
};

export default {
  generateEstimatePDF,
  shareEstimatePDF,
  printEstimatePDF,
  getEstimateHTML,
  isPDFSupported
};