import React, { useState } from 'react';
import { 
  View, 
  Text, 
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView
} from 'react-native';
import { X, Edit2, FileText } from 'lucide-react-native';

const InvoiceViewModal = ({ invoice, onClose, onSave, onNavigateToInvoices, isDarkMode }) => {
  const [editedInvoice] = useState(invoice);

  const colors = {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#111111' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#111827',
    textSecondary: isDarkMode ? '#9ca3af' : '#6b7280',
    border: isDarkMode ? '#1a1a1a' : '#e5e7eb',
  };

  const total = editedInvoice.lineItems.reduce(
    (sum, item) => sum + item.quantity * item.rate,
    0
  );

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleEditPress = () => {
    onClose();
    if (onNavigateToInvoices) {
      onNavigateToInvoices(invoice);
    }
  };

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.overlay}>
        {/* Background tap to close */}
        <TouchableOpacity 
          style={StyleSheet.absoluteFill} 
          activeOpacity={1}
          onPress={onClose}
        />
        
        {/* Modal content */}
        <View style={[styles.modalContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerLeft}>
              <FileText size={24} color="#3b82f6" />
              <Text style={[styles.invoiceNumber, { color: colors.text }]}>
                {editedInvoice.invoiceNumber}
              </Text>
            </View>
            
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={handleEditPress}
                style={[styles.editButton, { borderColor: colors.border }]}
                activeOpacity={0.6}
              >
                <Edit2 size={20} color={colors.text} />
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
                activeOpacity={0.6}
              >
                <X size={26} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Content */}
          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Client & Date Info */}
            <View style={styles.clientSection}>
              <Text style={[styles.billToLabel, { color: colors.textSecondary }]}>
                Bill To
              </Text>
              <Text style={[styles.clientName, { color: colors.text }]}>
                {editedInvoice.client}
              </Text>

              <View style={styles.datesRow}>
                <View style={styles.dateItem}>
                  <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
                    Invoice Date:{' '}
                  </Text>
                  <Text style={[styles.dateValue, { color: colors.text }]}>
                    {formatDate(editedInvoice.date)}
                  </Text>
                </View>
                
                {editedInvoice.dueDate && (
                  <View style={styles.dateItem}>
                    <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
                      Due:{' '}
                    </Text>
                    <Text style={[styles.dateValue, { color: colors.text }]}>
                      {formatDate(editedInvoice.dueDate)}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Line Items Header */}
            <View style={[styles.lineItemsHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.columnHeader, styles.descriptionColumn, { color: colors.textSecondary }]}>
                Description
              </Text>
              <Text style={[styles.columnHeader, styles.numberColumn, { color: colors.textSecondary }]}>
                Qty
              </Text>
              <Text style={[styles.columnHeader, styles.numberColumn, { color: colors.textSecondary }]}>
                Rate
              </Text>
              <Text style={[styles.columnHeader, styles.numberColumn, { color: colors.textSecondary }]}>
                Amount
              </Text>
            </View>

            {/* Line Items */}
            {editedInvoice.lineItems.map((item, idx) => (
              <View
                key={idx}
                style={[
                  styles.lineItem,
                  idx < editedInvoice.lineItems.length - 1 && { 
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border 
                  }
                ]}
              >
                <Text style={[styles.itemText, styles.descriptionColumn, { color: colors.text }]}>
                  {item.description}
                </Text>
                <Text style={[styles.itemText, styles.numberColumn, { color: colors.text }]}>
                  {item.quantity}
                </Text>
                <Text style={[styles.itemText, styles.numberColumn, { color: colors.text }]}>
                  ${item.rate.toFixed(2)}
                </Text>
                <Text style={[styles.itemText, styles.numberColumn, styles.amountText, { color: colors.text }]}>
                  ${(item.quantity * item.rate).toFixed(2)}
                </Text>
              </View>
            ))}

            {/* Total */}
            <View style={[styles.totalContainer, { backgroundColor: colors.bg }]}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>
                Total
              </Text>
              <Text style={styles.totalAmount}>
                ${total.toFixed(2)}
              </Text>
            </View>

            {/* Notes */}
            {editedInvoice.notes && (
              <View style={[styles.notesContainer, { backgroundColor: colors.bg }]}>
                <Text style={[styles.notesLabel, { color: colors.textSecondary }]}>
                  Notes
                </Text>
                <Text style={[styles.notesText, { color: colors.text }]}>
                  {editedInvoice.notes}
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  invoiceNumber: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    minWidth: 48,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    padding: 12,
    minWidth: 48,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
  },
  clientSection: {
    marginBottom: 24,
  },
  billToLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  clientName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  datesRow: {
    flexDirection: 'row',
    gap: 32,
  },
  dateItem: {
    flexDirection: 'row',
  },
  dateLabel: {
    fontSize: 14,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  lineItemsHeader: {
    flexDirection: 'row',
    paddingBottom: 12,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  columnHeader: {
    fontSize: 14,
    fontWeight: '500',
  },
  descriptionColumn: {
    flex: 2,
  },
  numberColumn: {
    flex: 1,
    textAlign: 'right',
  },
  lineItem: {
    flexDirection: 'row',
    paddingVertical: 12,
  },
  itemText: {
    fontSize: 14,
  },
  amountText: {
    fontWeight: '600',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
    marginTop: 16,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#10b981',
  },
  notesContainer: {
    padding: 16,
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 21,
  },
});

export default InvoiceViewModal;