import React from 'react';
import { 
  View, 
  Text, 
  Modal,
  ScrollView,
  StyleSheet,
  Dimensions
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { X, FileText, Edit2 } from 'lucide-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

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

// Minimum touch target size (Apple recommends 44x44)
const TOUCH_TARGET_SIZE = 44;
const HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 };

const EstimateModal = ({ estimate, isDarkMode, onClose, onNavigateToEstimates }) => {
  if (!estimate) return null;

  const colors = {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#111111' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#111827',
    textSecondary: isDarkMode ? '#9ca3af' : '#6b7280',
    border: isDarkMode ? '#1a1a1a' : '#e5e7eb',
  };

  const laborTotal = (estimate.laborHours || 0) * (estimate.laborRate || 0);
  const materialsTotal = (estimate.materials || []).reduce(
    (sum, m) => sum + parseFloat(m.cost || 0), 0
  );

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdropTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        
        <View 
          style={[styles.modalContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerLeft}>
              <FileText size={24} color="#3b82f6" />
              <View style={styles.headerInfo}>
                <Text style={[styles.estimateName, { color: colors.text }]}>
                  {estimate.name}
                </Text>
                {estimate.createdAt && (
                  <Text style={[styles.estimateDate, { color: colors.textSecondary }]}>
                    {formatDate(estimate.createdAt)}
                  </Text>
                )}
              </View>
            </View>
            
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  if (onNavigateToEstimates) {
                    onNavigateToEstimates(estimate);
                  }
                }}
                style={[styles.editButton, { borderColor: colors.border }]}
                activeOpacity={0.6}
                hitSlop={HIT_SLOP}
              >
                <Edit2 size={20} color={colors.text} />
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
                activeOpacity={0.6}
                hitSlop={HIT_SLOP}
              >
                <X size={26} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Content */}
          <ScrollView 
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* Labor Section */}
            <View style={styles.section}>
              <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                  Labor
                </Text>
                <Text style={styles.laborTotal}>
                  ${laborTotal.toFixed(2)}
                </Text>
              </View>
              <Text style={[styles.laborDetail, { color: colors.textSecondary }]}>
                {estimate.laborHours}h × ${estimate.laborRate}/hr
              </Text>
            </View>

            {/* Materials Section */}
            {estimate.materials && estimate.materials.length > 0 && (
              <View style={styles.section}>
                <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                    Materials
                  </Text>
                  <Text style={styles.materialsTotal}>
                    ${materialsTotal.toFixed(2)}
                  </Text>
                </View>
                
                {estimate.materials.map((material, idx) => (
                  <View key={idx} style={styles.materialItem}>
                    <Text style={[styles.materialName, { color: colors.text }]}>
                      {material.name}
                    </Text>
                    <Text style={[styles.materialCost, { color: colors.textSecondary }]}>
                      ${parseFloat(material.cost).toFixed(2)}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Grand Total */}
            <View style={[styles.totalContainer, { backgroundColor: colors.bg }]}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>
                Grand Total
              </Text>
              <Text style={styles.totalAmount}>
                ${(estimate.total || 0).toFixed(2)}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backdropTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 500,
    maxHeight: SCREEN_HEIGHT * 0.75,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  headerInfo: {
    flex: 1,
  },
  estimateName: {
    fontSize: 18,
    fontWeight: '600',
  },
  estimateDate: {
    fontSize: 14,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    minWidth: TOUCH_TARGET_SIZE,
    minHeight: TOUCH_TARGET_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    padding: 12,
    minWidth: TOUCH_TARGET_SIZE,
    minHeight: TOUCH_TARGET_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flexGrow: 0,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  laborTotal: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3b82f6',
  },
  laborDetail: {
    fontSize: 14,
  },
  materialsTotal: {
    fontSize: 20,
    fontWeight: '700',
    color: '#10b981',
  },
  materialItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  materialName: {
    fontSize: 14,
    flex: 1,
  },
  materialCost: {
    fontSize: 14,
    fontWeight: '500',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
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
});

export default EstimateModal;