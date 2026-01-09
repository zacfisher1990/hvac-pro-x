import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet,
  Modal,
  Pressable
} from 'react-native';
import { 
  ChevronDown, 
  ChevronUp, 
  Edit, 
  Trash2, 
  Send, 
  AlertCircle,
  Check 
} from 'lucide-react-native';
import { getColors } from '../../constants/theme';

const InvoiceCard = ({ 
  invoice, 
  onUpdateStatus,
  onViewInvoice,
  onDeleteInvoice,
  onSendInvoice,
  isDarkMode,
  colors 
}) => {
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const cardColors = colors || getColors(isDarkMode);

  // Status configuration
  const statusConfig = {
    'Draft': { 
      color: '#6b7280', 
      label: 'Draft',
      bgColor: '#f3f4f6'
    },
    'Pending': { 
      color: '#f59e0b', 
      label: 'Pending',
      bgColor: '#fef3c7'
    },
    'Paid': { 
      color: '#10b981', 
      label: 'Paid',
      bgColor: '#d1fae5'
    }
  };

  // Check if invoice is overdue
  const isOverdue = () => {
    if (invoice.status === 'Paid') return false;
    if (!invoice.dueDate) return false;
    
    const dueDate = new Date(invoice.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    
    return dueDate < today;
  };

  const overdueStatus = isOverdue();
  const currentStatus = invoice.status || 'Draft';
  const statusStyle = statusConfig[currentStatus] || statusConfig['Draft'];

  const handleStatusSelect = (status) => {
    if (onUpdateStatus) {
      onUpdateStatus(invoice.id, status);
    }
    setStatusDropdownOpen(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <View style={[styles.card, { backgroundColor: cardColors.cardBg, borderColor: cardColors.border }]}>
      {/* Header */}
      <TouchableOpacity 
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          <View style={styles.titleRow}>
            <Text style={[styles.invoiceNumber, { color: cardColors.subtext }]}>
              {invoice.invoiceNumber}
            </Text>
            <Text style={[styles.separator, { color: cardColors.subtext }]}>·</Text>
            <Text style={[styles.clientName, { color: cardColors.text }]} numberOfLines={1}>
              {invoice.description || invoice.client || invoice.clientName || 'Invoice'}
            </Text>
            {isExpanded ? (
              <ChevronUp size={16} color={cardColors.text} />
            ) : (
              <ChevronDown size={16} color={cardColors.text} />
            )}
          </View>
        </View>

        {/* Status Badges */}
        <View style={styles.statusContainer}>
          {overdueStatus && (
            <View style={styles.overdueBadge}>
              <AlertCircle size={10} color="#991b1b" />
            </View>
          )}

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation?.();
              setStatusDropdownOpen(true);
            }}
            style={[styles.statusBadge, { backgroundColor: `${statusStyle.color}15` }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.statusText, { color: statusStyle.color }]}>
              {statusStyle.label}
            </Text>
            <ChevronDown size={10} color={statusStyle.color} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* Date and Amount */}
      <TouchableOpacity 
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.summaryRow}
        activeOpacity={0.7}
      >
        <Text style={[styles.date, { color: cardColors.subtext }]}>
          {formatDate(invoice.date)}
        </Text>
        <Text style={[styles.total, { color: cardColors.text }]}>
          ${Number(invoice.amount || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}
        </Text>
      </TouchableOpacity>

      {/* Expanded Details */}
      {isExpanded && (
        <View style={[styles.expandedContent, { borderTopColor: cardColors.border }]}>
          {/* Send History */}
          {invoice.lastSentAt && (
            <View style={[styles.sentHistory, { backgroundColor: isDarkMode ? '#1a3a1a' : '#f0fdf4' }]}>
              <Check size={14} color={isDarkMode ? '#86efac' : '#166534'} />
              <View style={styles.sentHistoryText}>
                <Text style={[styles.sentTitle, { color: isDarkMode ? '#86efac' : '#166534' }]}>
                  Sent {invoice.sentCount > 1 ? `${invoice.sentCount} times` : 'once'}
                </Text>
                <Text style={[styles.sentDetails, { color: isDarkMode ? '#86efac' : '#166534' }]}>
                  Last sent to {invoice.lastSentTo}
                </Text>
              </View>
            </View>
          )}

          {/* Line Items */}
          {invoice.lineItems && invoice.lineItems.length > 0 && (
            <View style={styles.lineItemsList}>
              {invoice.lineItems.map((item, index) => (
                <View key={index} style={styles.lineItemRow}>
                  <Text style={[styles.lineItemDesc, { color: cardColors.subtext }]} numberOfLines={1}>
                    {item.description}
                  </Text>
                  <Text style={[styles.lineItemAmount, { color: cardColors.subtext }]}>
                    ${(item.quantity * item.rate).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Due Date */}
          {invoice.dueDate && (
            <Text style={[
              styles.dueDate, 
              { color: overdueStatus ? '#ef4444' : cardColors.subtext }
            ]}>
              Due: {formatDate(invoice.dueDate)}
              {overdueStatus && ' - Payment Overdue'}
            </Text>
          )}

          {/* Notes */}
          {invoice.notes && (
            <View style={[styles.notesBox, { backgroundColor: cardColors.mainBg }]}>
              <Text style={[styles.notesText, { color: cardColors.text }]}>
                {invoice.notes}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={() => onViewInvoice(invoice)}
              style={styles.editButton}
              activeOpacity={0.8}
            >
              <Edit size={14} color="white" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>

            {onSendInvoice && (
              <TouchableOpacity
                onPress={() => onSendInvoice(invoice)}
                style={styles.sendButton}
                activeOpacity={0.8}
              >
                <Send size={14} color="white" />
                <Text style={styles.sendButtonText}>Send</Text>
              </TouchableOpacity>
            )}

            {onDeleteInvoice && (
              <TouchableOpacity
                onPress={() => onDeleteInvoice(invoice.id, invoice.invoiceNumber)}
                style={styles.deleteButton}
                activeOpacity={0.8}
              >
                <Trash2 size={14} color="#ef4444" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Status Dropdown Modal */}
      <Modal
        visible={statusDropdownOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setStatusDropdownOpen(false)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setStatusDropdownOpen(false)}
        >
          <View style={[styles.dropdownMenu, { backgroundColor: cardColors.cardBg, borderColor: cardColors.border }]}>
            {Object.entries(statusConfig).map(([key, config]) => (
              <TouchableOpacity
                key={key}
                onPress={() => handleStatusSelect(key)}
                style={[
                  styles.dropdownItem,
                  currentStatus === key && { backgroundColor: isDarkMode ? `${config.color}20` : config.bgColor }
                ]}
                activeOpacity={0.7}
              >
                <Text style={[styles.dropdownItemText, { color: config.color }]}>
                  {config.label}
                </Text>
                {currentStatus === key && (
                  <Check size={14} color={config.color} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  invoiceNumber: {
    fontSize: 11,
    fontWeight: '500',
  },
  separator: {
    fontSize: 11,
  },
  clientName: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  overdueBadge: {
    padding: 4,
    borderRadius: 4,
    backgroundColor: '#fee2e2',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  date: {
    fontSize: 12,
  },
  total: {
    fontSize: 16,
    fontWeight: '600',
  },
  expandedContent: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  sentHistory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  sentHistoryText: {
    flex: 1,
  },
  sentTitle: {
    fontSize: 11,
    fontWeight: '600',
  },
  sentDetails: {
    fontSize: 10,
    opacity: 0.8,
  },
  lineItemsList: {
    marginBottom: 10,
  },
  lineItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  lineItemDesc: {
    fontSize: 13,
    flex: 1,
  },
  lineItemAmount: {
    fontSize: 13,
  },
  dueDate: {
    fontSize: 12,
    marginBottom: 6,
  },
  notesBox: {
    padding: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  notesText: {
    fontSize: 13,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2563eb',
    paddingVertical: 8,
    borderRadius: 6,
  },
  editButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#3b82f6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  sendButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dropdownMenu: {
    borderWidth: 1,
    borderRadius: 8,
    minWidth: 150,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  dropdownItemText: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default InvoiceCard;