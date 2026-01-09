import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Modal,
  ScrollView,
  StyleSheet,
  SafeAreaView
} from 'react-native';
import { X, FileText, Clock, DollarSign } from 'lucide-react-native';

// Helper function for date formatting
const formatDate = (timestamp) => {
  if (!timestamp) return '';
  
  let date;
  if (timestamp.toDate) {
    date = timestamp.toDate();
  } else if (typeof timestamp === 'string' || timestamp instanceof Date) {
    date = new Date(timestamp);
  } else {
    return '';
  }
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const JobEstimatesSummaryModal = ({ estimates = [], isDarkMode, onClose, onViewSingleEstimate }) => {
  if (!estimates || estimates.length === 0) return null;

  const colors = {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#111111' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#111827',
    textSecondary: isDarkMode ? '#9ca3af' : '#6b7280',
    border: isDarkMode ? '#1a1a1a' : '#e5e7eb',
  };

  // Calculate totals from all estimates
  const totalLabor = estimates.reduce((sum, est) => 
    sum + ((est.laborHours || 0) * (est.laborRate || 0)), 0
  );
  const totalMaterials = estimates.reduce((sum, est) => {
    const matTotal = (est.materials || []).reduce(
      (matSum, m) => matSum + parseFloat(m.cost || 0), 0
    );
    return sum + matTotal;
  }, 0);
  const grandTotal = estimates.reduce((sum, est) => sum + (est.total || 0), 0);

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <SafeAreaView style={styles.safeArea}>
          <View 
            style={[styles.modalContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}
            onStartShouldSetResponder={() => true}
          >
            {/* Header */}
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
              <View style={styles.headerLeft}>
                <FileText size={24} color="#3b82f6" />
                <View>
                  <Text style={[styles.headerTitle, { color: colors.text }]}>
                    Combined Estimates
                  </Text>
                  <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                    {estimates.length} estimate{estimates.length !== 1 ? 's' : ''}
                  </Text>
                </View>
              </View>
              
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
                activeOpacity={0.7}
              >
                <X size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView 
              style={styles.content}
              showsVerticalScrollIndicator={false}
            >
              {/* Individual Estimates */}
              {estimates.map((estimate, index) => (
                <View
                  key={estimate.id || index}
                  style={[
                    styles.estimateCard,
                    index < estimates.length - 1 && { 
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border 
                    }
                  ]}
                >
                  {/* Estimate Header */}
                  <View style={styles.estimateHeader}>
                    <View style={styles.estimateInfo}>
                      <Text style={[styles.estimateName, { color: colors.text }]}>
                        {estimate.name}
                      </Text>
                      {estimate.createdAt && (
                        <Text style={[styles.estimateDate, { color: colors.textSecondary }]}>
                          {formatDate(estimate.createdAt)}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.estimateTotal}>
                      ${(estimate.total || 0).toFixed(2)}
                    </Text>
                  </View>

                  {/* Labor & Materials Summary */}
                  <View style={styles.estimateDetails}>
                    <View style={styles.detailRow}>
                      <Clock size={16} color={colors.textSecondary} />
                      <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                        {estimate.laborHours}h × ${estimate.laborRate}/hr = $
                        {((estimate.laborHours || 0) * (estimate.laborRate || 0)).toFixed(2)}
                      </Text>
                    </View>

                    {estimate.materials && estimate.materials.length > 0 && (
                      <View style={styles.detailRow}>
                        <DollarSign size={16} color={colors.textSecondary} />
                        <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                          {estimate.materials.length} material
                          {estimate.materials.length !== 1 ? 's' : ''} = $
                          {(estimate.materials || [])
                            .reduce((sum, m) => sum + parseFloat(m.cost || 0), 0)
                            .toFixed(2)}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* View Details Button */}
                  <TouchableOpacity
                    onPress={() => onViewSingleEstimate(estimate)}
                    style={[styles.viewDetailsButton, { borderColor: colors.border }]}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.viewDetailsText}>View Details</Text>
                  </TouchableOpacity>
                </View>
              ))}

              {/* Totals Summary */}
              <View style={[styles.totalsSection, { borderTopColor: colors.border }]}>
                <View style={styles.totalRow}>
                  <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
                    Total Labor
                  </Text>
                  <Text style={[styles.totalValue, { color: colors.text }]}>
                    ${totalLabor.toFixed(2)}
                  </Text>
                </View>

                <View style={styles.totalRow}>
                  <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
                    Total Materials
                  </Text>
                  <Text style={[styles.totalValue, { color: colors.text }]}>
                    ${totalMaterials.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Grand Total */}
              <View style={[styles.grandTotalContainer, { backgroundColor: colors.bg }]}>
                <Text style={[styles.grandTotalLabel, { color: colors.text }]}>
                  Grand Total
                </Text>
                <Text style={styles.grandTotalAmount}>
                  ${grandTotal.toFixed(2)}
                </Text>
              </View>

              {/* Close Button */}
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeFullButton}
                activeOpacity={0.7}
              >
                <Text style={styles.closeFullButtonText}>Close</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </SafeAreaView>
      </TouchableOpacity>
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
  safeArea: {
    width: '100%',
    maxWidth: 600,
  },
  modalContainer: {
    width: '100%',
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    padding: 20,
  },
  estimateCard: {
    paddingBottom: 16,
    marginBottom: 16,
  },
  estimateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  estimateInfo: {
    flex: 1,
  },
  estimateName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  estimateDate: {
    fontSize: 14,
  },
  estimateTotal: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10b981',
  },
  estimateDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
  },
  viewDetailsButton: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewDetailsText: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '600',
  },
  totalsSection: {
    paddingTop: 16,
    borderTopWidth: 2,
    marginBottom: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 14,
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  grandTotalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  grandTotalLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  grandTotalAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#10b981',
  },
  closeFullButton: {
    width: '100%',
    padding: 14,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    alignItems: 'center',
  },
  closeFullButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
});

export default JobEstimatesSummaryModal;