import React from 'react';
import { 
  View, 
  Text, 
  Modal, 
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView, TouchableOpacity } from 'react-native-gesture-handler';
import { X, Trash2 } from 'lucide-react-native';
import InvoiceForm from './InvoiceForm';

// Minimum touch target size (Apple recommends 44x44)
const TOUCH_TARGET_SIZE = 44;
const HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 };

const InvoiceModal = ({
  editingInvoice,
  onSave,
  onCancel,
  onDelete,
  isDarkMode,
  colors,
  estimates = [],
  jobs = [],
  invoices = [],
  isNewInvoice = false
}) => {
  // Don't render if neither editingInvoice nor isNewInvoice is true
  const isVisible = editingInvoice !== null || isNewInvoice;
  
  if (!isVisible) return null;

  const modalTitle = isNewInvoice ? 'New Invoice' : 'Edit Invoice';

  return (
    <Modal
      visible={true}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onCancel}
    >
      <SafeAreaProvider>
        <GestureHandlerRootView style={styles.gestureRoot}>
          <SafeAreaView 
            style={[styles.container, { backgroundColor: colors.cardBg }]}
            edges={['top', 'bottom']}
          >
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.keyboardView}
            >
              {/* Header */}
              <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {modalTitle}
                </Text>
                <TouchableOpacity
                  onPress={onCancel}
                  style={styles.closeButton}
                  activeOpacity={0.6}
                  hitSlop={HIT_SLOP}
                >
                  <X size={26} color={colors.subtext} />
                </TouchableOpacity>
              </View>

              {/* Scrollable Content */}
              <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <InvoiceForm
                  isDarkMode={isDarkMode}
                  editingInvoice={editingInvoice}
                  onSave={onSave}
                  onCancel={onCancel}
                  estimates={estimates}
                  jobs={jobs}
                  colors={colors}
                />
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </Modal>
  );
};

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  closeButton: {
    padding: 12,
    minWidth: TOUCH_TARGET_SIZE,
    minHeight: TOUCH_TARGET_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
});

export default InvoiceModal;