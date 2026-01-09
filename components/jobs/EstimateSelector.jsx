import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView,
  StyleSheet,
  Modal 
} from 'react-native';
import { Plus } from 'lucide-react-native';

const EstimateSelector = ({ 
  linkedEstimate, 
  estimates, 
  showEstimateMenu,
  setShowEstimateMenu,
  onSelectEstimate, 
  onCreateNewEstimate, 
  onViewEstimate,
  onRemoveEstimate,
  estimateMenuRef,
  isDarkMode,
  colors,
  hideButton = false
}) => {
  if (linkedEstimate) {
    return (
      <View style={styles.linkedEstimateContainer}>
        <TouchableOpacity
          onPress={() => onViewEstimate(linkedEstimate.id)}
          style={[
            styles.linkedEstimateButton,
            { 
              backgroundColor: colors.bg || colors.mainBg,
              borderColor: colors.border 
            }
          ]}
          activeOpacity={0.7}
        >
          <View style={styles.linkedEstimateInfo}>
            <Text style={[styles.linkedEstimateName, { color: colors.text }]}>
              {linkedEstimate.name}
            </Text>
            <Text style={[styles.linkedEstimateTotal, { color: colors.subtext }]}>
              ${Number(linkedEstimate.total || 0).toLocaleString()}
            </Text>
          </View>
          <View style={styles.viewBadge}>
            <Text style={styles.viewBadgeText}>View</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={onRemoveEstimate}
          style={[
            styles.removeButton,
            { borderColor: colors.border }
          ]}
          activeOpacity={0.7}
        >
          <Text style={[styles.removeButtonText, { color: colors.subtext }]}>
            Remove Estimate
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Only show button if hideButton is false */}
      {!hideButton && (
        <TouchableOpacity
          onPress={() => setShowEstimateMenu(!showEstimateMenu)}
          style={[
            styles.addButton,
            { 
              backgroundColor: colors.inputBg || colors.cardBg,
              borderColor: colors.border 
            }
          ]}
          activeOpacity={0.7}
        >
          <Plus size={18} color="#2563eb" />
          <Text style={styles.addButtonText}>Add Estimate</Text>
        </TouchableOpacity>
      )}

      {/* Dropdown Menu as Modal */}
      <Modal
        visible={showEstimateMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowEstimateMenu(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowEstimateMenu(false)}
        >
          <View 
            style={[
              styles.menuContainer,
              { 
                backgroundColor: colors.cardBg,
                borderColor: colors.border 
              }
            ]}
          >
            {/* Create New Estimate Button */}
            <TouchableOpacity
              onPress={() => {
                setShowEstimateMenu(false);
                onCreateNewEstimate();
              }}
              style={[styles.menuItem, { borderBottomColor: colors.border }]}
              activeOpacity={0.7}
            >
              <Plus size={16} color="#2563eb" />
              <Text style={styles.createNewText}>Create New Estimate</Text>
            </TouchableOpacity>

            {/* Existing Estimates List */}
            <ScrollView style={styles.estimatesList}>
              {estimates.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={[styles.emptyText, { color: colors.subtext }]}>
                    No estimates available
                  </Text>
                </View>
              ) : (
                estimates.map((estimate) => (
                  <TouchableOpacity
                    key={estimate.id}
                    onPress={() => {
                      onSelectEstimate(estimate);
                      setShowEstimateMenu(false);
                    }}
                    style={[styles.estimateItem, { borderBottomColor: colors.border }]}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.estimateName, { color: colors.text }]}>
                      {estimate.name || 'Untitled Estimate'}
                    </Text>
                    <Text style={[styles.estimateTotal, { color: colors.subtext }]}>
                      ${Number(estimate.total || 0).toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>

            {/* Cancel Button */}
            <TouchableOpacity
              onPress={() => setShowEstimateMenu(false)}
              style={[styles.cancelButton, { borderTopColor: colors.border }]}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  linkedEstimateContainer: {
    marginBottom: 12,
  },
  linkedEstimateButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkedEstimateInfo: {
    flex: 1,
  },
  linkedEstimateName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  linkedEstimateTotal: {
    fontSize: 12,
  },
  viewBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#2563eb',
    borderRadius: 4,
  },
  viewBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  removeButton: {
    width: '100%',
    padding: 8,
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
  },
  removeButtonText: {
    fontSize: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#2563eb',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  menuContainer: {
    width: '100%',
    maxWidth: 400,
    maxHeight: 400,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderBottomWidth: 1,
  },
  createNewText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '600',
  },
  estimatesList: {
    maxHeight: 250,
  },
  emptyState: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  estimateItem: {
    padding: 16,
    borderBottomWidth: 1,
  },
  estimateName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  estimateTotal: {
    fontSize: 12,
  },
  cancelButton: {
    padding: 16,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  cancelText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default EstimateSelector;