// src/features/invoices/SendInvoiceModal.jsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Dimensions
} from 'react-native';
import { GestureHandlerRootView, TouchableOpacity } from 'react-native-gesture-handler';
import { 
  X, 
  Mail, 
  Download, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Share2,
  Printer,
  MessageSquare,
  Eye,
  ArrowLeft,
  FileText
} from 'lucide-react-native';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { 
  generateInvoicePDF, 
  shareInvoicePDF, 
  printInvoicePDF,
  isPDFSupported,
  getInvoiceHTML
} from './generateInvoicePDF';
// Only import these on native platforms
let MailComposer = null;
let Sharing = null;
let WebView = null;
if (Platform.OS !== 'web') {
  MailComposer = require('expo-mail-composer');
  Sharing = require('expo-sharing');
  // WebView for PDF preview on native
  try {
    WebView = require('react-native-webview').WebView;
  } catch (e) {
    console.log('react-native-webview not available');
  }
}

const SendInvoiceModal = ({ 
  visible,
  invoice, 
  onClose, 
  onSendSuccess,
  userInfo = {},
  userData = {}, // For payment methods
  isDarkMode = false 
}) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  
  // NEW: Preview step state
  const [showPreview, setShowPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  const isWeb = Platform.OS === 'web';
  const screenHeight = Dimensions.get('window').height;

  const colors = {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#111111' : '#ffffff',
    border: isDarkMode ? '#2a2a2a' : '#e5e7eb',
    text: isDarkMode ? '#ffffff' : '#111827',
    textSecondary: isDarkMode ? '#9ca3af' : '#6b7280',
    inputBg: isDarkMode ? '#1a1a1a' : '#ffffff',
    buttonBg: '#3b82f6',
    buttonText: '#ffffff',
    successBg: '#10b981',
    errorBg: '#ef4444'
  };

  // Generate default message with payment methods
  const generateDefaultMessage = () => {
    if (!invoice) return '';
    
    const clientName = invoice.clientName || invoice.client || 'there';
    const invoiceNumber = invoice.invoiceNumber || 'N/A';
    const total = parseFloat(invoice.total || invoice.amount || 0).toFixed(2);
    const dueDate = invoice.dueDate || 'upon receipt';
    
    let baseMessage = `Please find attached invoice #${invoiceNumber} for $${total}.`;
    
    baseMessage += `\n\nPayment is due ${dueDate}.`;
    
    // Add payment methods if available
    const paymentMethods = userData?.paymentMethods || [];
    if (paymentMethods.length > 0) {
      baseMessage += '\n\nPayment Methods:';
      paymentMethods.forEach(method => {
        if (method.name && method.url) {
          baseMessage += `\n• ${method.name}: ${method.url}`;
        } else if (method.name) {
          baseMessage += `\n• ${method.name}`;
        }
      });
    }
    
    baseMessage += '\n\nThank you for your business!';
    
    return baseMessage;
  };

  // Regenerate message when modal opens or invoice/userData changes
  useEffect(() => {
    if (visible && invoice) {
      setEmail(invoice.clientEmail || '');
      setMessage(generateDefaultMessage());
      setSent(false);
      setError('');
      setLoading(false);
      setLoadingAction('');
      setShowPreview(false);
      setPreviewHtml('');
    }
  }, [visible, invoice?.id, userData?.paymentMethods]);

  // Status colors for display
  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return '#10b981';
      case 'Pending': return '#f59e0b';
      case 'Overdue': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const resetState = () => {
    setEmail('');
    setMessage('');
    setLoading(false);
    setLoadingAction('');
    setSent(false);
    setError('');
    setShowPreview(false);
    setPreviewHtml('');
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  /**
   * NEW: Show PDF preview before sending
   */
  const handleShowPreview = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setLoadingPreview(true);
    setError('');

    try {
      // Generate the HTML for preview
      const html = getInvoiceHTML(invoice, userInfo);
      setPreviewHtml(html);
      setShowPreview(true);
    } catch (err) {
      console.error('Error generating preview:', err);
      setError('Failed to generate preview. Please try again.');
    } finally {
      setLoadingPreview(false);
    }
  };

  /**
   * Go back from preview to edit
   */
  const handleBackFromPreview = () => {
    setShowPreview(false);
  };

  /**
   * Send via Firebase Cloud Function (works on all platforms)
   */
  const handleSendViaCloudFunction = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setLoadingAction('email');
    setError('');

    try {
      const functions = getFunctions();
      const sendInvoiceEmail = httpsCallable(functions, 'sendInvoiceEmail');
      
      await sendInvoiceEmail({
        invoice,
        recipientEmail: email,
        message: message,
        userInfo: userInfo
      });
      
      setSent(true);
      setShowPreview(false);
      if (onSendSuccess) {
        onSendSuccess(email, 'email');
      }
      
      setTimeout(() => {
        handleClose();
      }, 2000);
      
    } catch (err) {
      console.error('Error sending email via cloud function:', err);
      setError(err.message || 'Failed to send email. Please try again.');
    } finally {
      setLoading(false);
      setLoadingAction('');
    }
  };

  /**
   * Send via device email app (native only)
   */
  const handleSendViaNativeEmail = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setLoadingAction('email');
    setError('');

    try {
      const isAvailable = await MailComposer.isAvailableAsync();
      
      if (!isAvailable) {
        // Fall back to cloud function
        await handleSendViaCloudFunction();
        return;
      }

      // Generate PDF
      const pdfUri = await generateInvoicePDF(invoice, userInfo);

      // Compose email with attachment
      const result = await MailComposer.composeAsync({
        recipients: [email],
        subject: `Invoice ${invoice.invoiceNumber ? '#' + invoice.invoiceNumber : ''} from ${userInfo.businessName || 'Your Business'}`,
        body: message,
        attachments: [pdfUri]
      });

      if (result.status === 'sent') {
        setSent(true);
        setShowPreview(false);
        if (onSendSuccess) {
          onSendSuccess(email, 'email');
        }
        setTimeout(() => {
          handleClose();
        }, 2000);
      }
    } catch (err) {
      console.error('Error sending email:', err);
      setError('Could not open email app. Tap Email again to send via our servers.');
      setLoadingAction('cloud');
    } finally {
      setLoading(false);
      setLoadingAction('');
    }
  };

  /**
   * Main email handler - now called from preview screen
   */
  const handleConfirmAndSend = async () => {
    await handleSendViaCloudFunction();
  };

  /**
   * Share via native share sheet
   */
  const handleShare = async () => {
    if (isWeb) {
      setError('Sharing is not available in the browser. Use the Email button instead.');
      return;
    }

    setLoading(true);
    setLoadingAction('share');
    setError('');

    try {
      await shareInvoicePDF(invoice, userInfo);
      if (onSendSuccess) {
        onSendSuccess(email || 'shared', 'share');
      }
    } catch (err) {
      console.error('Error sharing:', err);
      if (!err.message?.includes('cancelled')) {
        setError(err.message || 'Failed to share. Please try again.');
      }
    } finally {
      setLoading(false);
      setLoadingAction('');
    }
  };

  /**
   * Download/Save PDF
   */
  const handleDownload = async () => {
    if (isWeb) {
      setError('PDF download is not available in the browser. Use the Email button to receive a PDF.');
      return;
    }

    setLoading(true);
    setLoadingAction('download');
    setError('');

    try {
      const pdfUri = await generateInvoicePDF(invoice, userInfo);
      
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(pdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save Invoice PDF',
          UTI: 'com.adobe.pdf'
        });
      }
      
      Alert.alert('Success', 'PDF generated successfully!');
    } catch (err) {
      console.error('Error downloading:', err);
      setError(err.message || 'Failed to generate PDF.');
    } finally {
      setLoading(false);
      setLoadingAction('');
    }
  };

  /**
   * Print PDF
   */
  const handlePrint = async () => {
    setLoading(true);
    setLoadingAction('print');
    setError('');

    try {
      await printInvoicePDF(invoice, userInfo);
    } catch (err) {
      console.error('Error printing:', err);
      setError(err.message || 'Failed to print.');
    } finally {
      setLoading(false);
      setLoadingAction('');
    }
  };

  if (!invoice) return null;

  // Check if payment methods are configured
  const hasPaymentMethods = userData?.paymentMethods?.length > 0;

  // PREVIEW SCREEN
  if (showPreview) {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleBackFromPreview}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={[styles.fullScreenModal, { backgroundColor: colors.cardBg }]}>
          {/* Preview Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity 
              onPress={handleBackFromPreview} 
              style={styles.backButton}
              activeOpacity={0.7}
            >
              <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <View style={styles.headerTitleCenter}>
              <FileText size={22} color={colors.buttonBg} />
              <Text style={[styles.headerText, { color: colors.text }]}>Preview Invoice</Text>
            </View>
            <TouchableOpacity 
              onPress={handleClose} 
              style={styles.closeButton}
              activeOpacity={0.7}
            >
              <X size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* PDF Preview */}
          <View style={styles.previewContainer}>
            {isWeb || !WebView ? (
              <View style={styles.webPreviewFallback}>
                <FileText size={64} color={colors.textSecondary} />
                <Text style={[styles.webPreviewText, { color: colors.text }]}>
                  Invoice #{invoice.invoiceNumber || 'N/A'}
                </Text>
                <Text style={[styles.webPreviewSubtext, { color: colors.textSecondary }]}>
                  {invoice.clientName || invoice.client || 'Client'}
                </Text>
                <Text style={[styles.webPreviewAmount, { color: colors.text }]}>
                  ${parseFloat(invoice.total || invoice.amount || 0).toFixed(2)}
                </Text>
                {isWeb && (
                  <Text style={[styles.webPreviewNote, { color: colors.textSecondary }]}>
                    PDF preview available in mobile app
                  </Text>
                )}
              </View>
            ) : (
              <WebView
                source={{ html: previewHtml }}
                style={styles.webView}
                scalesPageToFit={true}
                showsVerticalScrollIndicator={true}
                originWhitelist={['*']}
              />
            )}
          </View>

          {/* Send Details Summary */}
          <View style={[styles.sendSummary, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f3f4f6', borderTopColor: colors.border }]}>
            <View style={styles.sendSummaryRow}>
              <Mail size={16} color={colors.textSecondary} />
              <Text style={[styles.sendSummaryText, { color: colors.text }]} numberOfLines={1}>
                To: {email}
              </Text>
            </View>
          </View>

          {/* Error Message */}
          {error ? (
            <View style={[styles.errorContainerPreview, { marginHorizontal: 20 }]}>
              <AlertCircle size={20} color="#dc2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Confirm & Send Button */}
          <View style={styles.previewActions}>
            <TouchableOpacity
              style={[
                styles.confirmSendButton,
                { backgroundColor: loading ? colors.textSecondary : colors.successBg }
              ]}
              onPress={handleConfirmAndSend}
              disabled={loading}
              activeOpacity={0.7}
            >
              {loading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <Send size={20} color="white" />
                  <Text style={styles.confirmSendText}>Confirm & Send</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
        </GestureHandlerRootView>
      </Modal>
    );
  }

  // MAIN FORM SCREEN
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardAvoidingView 
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.cardBg }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerTitle}>
              <Mail size={22} color={colors.buttonBg} />
              <Text style={[styles.headerText, { color: colors.text }]}>Send Invoice</Text>
            </View>
            <TouchableOpacity 
              onPress={handleClose} 
              style={styles.closeButton}
              activeOpacity={0.7}
            >
              <X size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {sent ? (
              <View style={styles.successContainer}>
                <CheckCircle size={64} color={colors.successBg} />
                <Text style={[styles.successTitle, { color: colors.text }]}>
                  Invoice Sent!
                </Text>
                <Text style={[styles.successSubtitle, { color: colors.textSecondary }]}>
                  Your invoice has been sent to {email}
                </Text>
              </View>
            ) : (
              <>
                {/* Invoice Preview Card */}
                <View style={[styles.previewCard, { borderColor: colors.border, backgroundColor: colors.cardBg }]}>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Invoice #</Text>
                    <Text style={[styles.previewValue, { color: colors.text }]}>
                      {invoice.invoiceNumber || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Client</Text>
                    <Text style={[styles.previewValue, { color: colors.text }]} numberOfLines={1}>
                      {invoice.clientName || invoice.client || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Due Date</Text>
                    <Text style={[styles.previewValue, { color: colors.text }]}>
                      {invoice.dueDate || 'Upon Receipt'}
                    </Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Status</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(invoice.status) }]}>
                      <Text style={styles.statusText}>{invoice.status || 'Draft'}</Text>
                    </View>
                  </View>
                  <View style={[styles.previewRow, styles.totalRow, { borderTopColor: colors.border }]}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Total</Text>
                    <Text style={[styles.totalValue, { color: colors.text }]}>
                      ${parseFloat(invoice.total || invoice.amount || 0).toFixed(2)}
                    </Text>
                  </View>
                </View>

                {/* Email Input */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Client Email</Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      { 
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text
                      }
                    ]}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="client@example.com"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </View>

                {/* Message Input */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Message (Optional)</Text>
                  <TextInput
                    style={[
                      styles.textArea,
                      { 
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text
                      }
                    ]}
                    value={message}
                    onChangeText={setMessage}
                    placeholder="Add a personal message..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={5}
                    textAlignVertical="top"
                  />
                  {/* Payment methods hint */}
                  {!hasPaymentMethods && (
                    <View style={styles.paymentMethodsIndicator}>
                      <MessageSquare size={14} color={colors.textSecondary} />
                      <Text style={[styles.paymentMethodsHint, { color: colors.textSecondary }]}>
                        Add payment methods in Account → Edit Profile
                      </Text>
                    </View>
                  )}
                </View>

                {/* Error Message */}
                {error ? (
                  <View style={styles.errorContainer}>
                    <AlertCircle size={20} color="#dc2626" />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                {/* Web Notice */}
                {isWeb ? (
                  <View style={[styles.noticeContainer, { backgroundColor: isDarkMode ? '#1e3a5f' : '#eff6ff', borderColor: isDarkMode ? '#2563eb' : '#bfdbfe' }]}>
                    <Text style={[styles.noticeText, { color: isDarkMode ? '#93c5fd' : '#1e40af' }]}>
                      📱 For full features (PDF, Share, Print), use the mobile app. Email works on all platforms.
                    </Text>
                  </View>
                ) : null}

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                  {/* Row 1: PDF & Print (native only) */}
                  {!isWeb && (
                    <View style={styles.buttonRow}>
                      <View style={styles.buttonWrapper}>
                        <TouchableOpacity
                          style={[styles.secondaryButton, { borderColor: colors.border }]}
                          onPress={handleDownload}
                          disabled={loading}
                          activeOpacity={0.7}
                        >
                          {loading && loadingAction === 'download' ? (
                            <ActivityIndicator size="small" color={colors.text} />
                          ) : (
                            <>
                              <Download size={18} color={colors.text} />
                              <Text style={[styles.secondaryButtonText, { color: colors.text }]}>
                                PDF
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>

                      <View style={styles.buttonWrapper}>
                        <TouchableOpacity
                          style={[styles.secondaryButton, { borderColor: colors.border }]}
                          onPress={handlePrint}
                          disabled={loading}
                          activeOpacity={0.7}
                        >
                          {loading && loadingAction === 'print' ? (
                            <ActivityIndicator size="small" color={colors.text} />
                          ) : (
                            <>
                              <Printer size={18} color={colors.text} />
                              <Text style={[styles.secondaryButtonText, { color: colors.text }]}>
                                Print
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Row 2: Share & Preview/Send */}
                  <View style={styles.buttonRow}>
                    {!isWeb && (
                      <View style={styles.buttonWrapper}>
                        <TouchableOpacity
                          style={[styles.secondaryButton, { borderColor: colors.border }]}
                          onPress={handleShare}
                          disabled={loading}
                          activeOpacity={0.7}
                        >
                          {loading && loadingAction === 'share' ? (
                            <ActivityIndicator size="small" color={colors.text} />
                          ) : (
                            <>
                              <Share2 size={18} color={colors.text} />
                              <Text style={[styles.secondaryButtonText, { color: colors.text }]}>
                                Share
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    )}

                    <View style={styles.buttonWrapper}>
                      <TouchableOpacity
                        style={[
                          styles.primaryButton,
                          { backgroundColor: (!email || loading || loadingPreview) ? colors.textSecondary : colors.buttonBg }
                        ]}
                        onPress={handleShowPreview}
                        disabled={!email || loading || loadingPreview}
                        activeOpacity={0.7}
                      >
                        {loadingPreview ? (
                          <ActivityIndicator size="small" color="white" />
                        ) : (
                          <>
                            <Eye size={18} color="white" />
                            <Text style={styles.primaryButtonText}>
                              Preview & Send
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  fullScreenModal: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 50 : 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitleCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    justifyContent: 'center',
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  previewCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  previewLabel: {
    fontSize: 14,
  },
  previewValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    marginLeft: 10,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    marginBottom: 0,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    minHeight: 140,
  },
  paymentMethodsIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  paymentMethodsHint: {
    fontSize: 12,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorContainerPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  errorText: {
    color: '#991b1b',
    fontSize: 14,
    flex: 1,
  },
  noticeContainer: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  noticeText: {
    fontSize: 13,
    textAlign: 'center',
  },
  actionButtons: {
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    marginBottom: 12,
    marginHorizontal: -6,
  },
  buttonWrapper: {
    flex: 1,
    paddingHorizontal: 6,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  // Preview screen styles
  previewContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  webView: {
    flex: 1,
    backgroundColor: 'white',
  },
  webPreviewFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: '#f9fafb',
  },
  webPreviewText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  webPreviewSubtext: {
    fontSize: 16,
    marginTop: 8,
  },
  webPreviewAmount: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 16,
  },
  webPreviewNote: {
    fontSize: 13,
    marginTop: 24,
    textAlign: 'center',
  },
  sendSummary: {
    padding: 16,
    borderTopWidth: 1,
  },
  sendSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sendSummaryText: {
    fontSize: 14,
    flex: 1,
  },
  previewActions: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  confirmSendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
  },
  confirmSendText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SendInvoiceModal;