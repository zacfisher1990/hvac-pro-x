// src/features/estimates/SendEstimateModal.jsx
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
  Linking,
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
  Eye,
  ArrowLeft,
  FileText
} from 'lucide-react-native';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { 
  generateEstimatePDF, 
  shareEstimatePDF, 
  printEstimatePDF,
  isPDFSupported,
  getEstimateHTML
} from './generateEstimatePDF';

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

const SendEstimateModal = ({ 
  visible,
  estimate, 
  onClose, 
  onSendSuccess,
  userInfo = {},
  isDarkMode = false 
}) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  
  // Preview step state
  const [showPreview, setShowPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  const isWeb = Platform.OS === 'web';
  const canGeneratePDF = isPDFSupported();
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

  // Generate default message
  const generateDefaultMessage = () => {
    if (!estimate) return '';
    return `Please find attached your estimate for ${estimate?.name || 'your project'}.\n\nThis estimate is valid for 30 days. If you have any questions, please don't hesitate to reach out.\n\nThank you for considering our services!`;
  };

  // Reset state when modal opens
  useEffect(() => {
    if (visible && estimate) {
      setEmail(estimate.clientEmail || '');
      setMessage(generateDefaultMessage());
      setSent(false);
      setError('');
      setLoading(false);
      setLoadingAction('');
      setShowPreview(false);
      setPreviewHtml('');
    }
  }, [visible, estimate?.id]);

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
   * Show PDF preview before sending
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
      const html = getEstimateHTML(estimate, userInfo);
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
      const sendEstimateEmail = httpsCallable(functions, 'sendEstimateEmail');
      
      await sendEstimateEmail({
        estimate: estimate,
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
        await handleSendViaCloudFunction();
        return;
      }

      const pdfUri = await generateEstimatePDF(estimate, userInfo);

      const result = await MailComposer.composeAsync({
        recipients: [email],
        subject: `Estimate ${estimate.estimateNumber ? '#' + estimate.estimateNumber : ''} - ${estimate.name || 'Your Project'}`,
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
   * Main send handler - called from preview screen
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
      await shareEstimatePDF(estimate, userInfo);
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
      setError('PDF download is not available in the browser. Use the Email button to receive a PDF via email.');
      return;
    }

    setLoading(true);
    setLoadingAction('download');
    setError('');

    try {
      const pdfUri = await generateEstimatePDF(estimate, userInfo);
      
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(pdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save Estimate PDF',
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
      await printEstimatePDF(estimate, userInfo);
    } catch (err) {
      console.error('Error printing:', err);
      setError(err.message || 'Failed to print.');
    } finally {
      setLoading(false);
      setLoadingAction('');
    }
  };

  if (!estimate) return null;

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
              <Text style={[styles.headerText, { color: colors.text }]}>Preview Estimate</Text>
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
                  Estimate #{estimate.estimateNumber || 'N/A'}
                </Text>
                <Text style={[styles.webPreviewSubtext, { color: colors.textSecondary }]}>
                  {estimate.name || 'Project'}
                </Text>
                <Text style={[styles.webPreviewClient, { color: colors.textSecondary }]}>
                  {estimate.clientName || 'Client'}
                </Text>
                <Text style={[styles.webPreviewAmount, { color: colors.text }]}>
                  ${parseFloat(estimate.total || 0).toFixed(2)}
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
              <Text style={[styles.headerText, { color: colors.text }]}>Send Estimate</Text>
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
                  Estimate Sent!
                </Text>
                <Text style={[styles.successSubtitle, { color: colors.textSecondary }]}>
                  Your estimate has been sent to {email}
                </Text>
              </View>
            ) : (
              <>
                {/* Estimate Preview Card */}
                <View style={[styles.previewCard, { borderColor: colors.border, backgroundColor: colors.cardBg }]}>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Estimate #</Text>
                    <Text style={[styles.previewValue, { color: colors.text }]}>
                      {estimate.estimateNumber || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Project</Text>
                    <Text style={[styles.previewValue, { color: colors.text }]} numberOfLines={1}>
                      {estimate.name || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Client</Text>
                    <Text style={[styles.previewValue, { color: colors.text }]} numberOfLines={1}>
                      {estimate.clientName || 'N/A'}
                    </Text>
                  </View>
                  <View style={[styles.previewRow, styles.totalRow, { borderTopColor: colors.border }]}>
                    <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Total</Text>
                    <Text style={[styles.totalValue, { color: colors.text }]}>
                      ${parseFloat(estimate.total || 0).toFixed(2)}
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
    minHeight: 120,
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
  webPreviewClient: {
    fontSize: 14,
    marginTop: 4,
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

export default SendEstimateModal;