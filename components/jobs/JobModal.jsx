import React from 'react';
import { 
  View, 
  Text, 
  Modal,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView, TouchableOpacity } from 'react-native-gesture-handler';
import { X, Trash2 } from 'lucide-react-native';
import JobForm from './JobForm';

// Minimum touch target size (Apple recommends 44x44)
const TOUCH_TARGET_SIZE = 44;
const HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 };

const JobModal = ({
  viewingJob,
  formData,
  setFormData,
  linkedEstimate,
  linkedEstimates = [],
  estimates,
  showEstimateMenu,
  setShowEstimateMenu,
  onSelectEstimate,
  onCreateNewEstimate,
  onViewEstimate,
  onRemoveEstimate,
  onAddAdditionalEstimate,
  onViewAllEstimates,
  estimateMenuRef,
  onClose,
  onSave,
  onDelete,
  isDarkMode,
  colors,
  isNewJob = false,
  onAddTechnician,
  onRemoveTechnician
}) => {
  // Only render if we're creating a new job OR viewing an existing job
  if (!isNewJob && !viewingJob) return null;

  const modalTitle = isNewJob ? 'New Job' : 'Job Details';
  const saveButtonText = isNewJob ? 'Add Job' : 'Save Changes';

  // Check if this is a shared job (team member view)
  const isSharedJob = viewingJob?.isSharedJob === true;

  const isFormValid = (formData.title || '').trim() !== '' && (formData.client || '').trim() !== '';

  return (
    <Modal
      visible={true}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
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
                  onPress={onClose}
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
                <JobForm
                  formData={formData}
                  setFormData={setFormData}
                  linkedEstimate={linkedEstimate}
                  linkedEstimates={linkedEstimates}
                  estimates={estimates}
                  showEstimateMenu={showEstimateMenu}
                  setShowEstimateMenu={setShowEstimateMenu}
                  onSelectEstimate={onSelectEstimate}
                  onCreateNewEstimate={onCreateNewEstimate}
                  onViewEstimate={onViewEstimate}
                  onRemoveEstimate={onRemoveEstimate}
                  onAddAdditionalEstimate={onAddAdditionalEstimate}
                  onViewAllEstimates={onViewAllEstimates}
                  estimateMenuRef={estimateMenuRef}
                  isDarkMode={isDarkMode}
                  colors={colors}
                  onAddTechnician={onAddTechnician}
                  onRemoveTechnician={onRemoveTechnician}
                  isSharedJob={isSharedJob}
                />
              </ScrollView>

              {/* Footer Actions */}
              <View style={[styles.footer, { borderTopColor: colors.border }]}>
                {/* Action Buttons - Hide for shared jobs */}
                {!isSharedJob ? (
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      onPress={onSave}
                      disabled={!isFormValid}
                      style={[
                        styles.saveButton,
                        !isFormValid && styles.saveButtonDisabled
                      ]}
                      activeOpacity={0.6}
                    >
                      <Text style={styles.saveButtonText}>{saveButtonText}</Text>
                    </TouchableOpacity>
                    
                    {isNewJob ? (
                      <TouchableOpacity
                        onPress={onClose}
                        style={[styles.cancelButton, { borderColor: colors.border }]}
                        activeOpacity={0.6}
                      >
                        <Text style={[styles.cancelButtonText, { color: colors.text }]}>Cancel</Text>
                      </TouchableOpacity>
                    ) : (
                      onDelete && viewingJob && (
                        <TouchableOpacity
                          onPress={() => onDelete(viewingJob.id, viewingJob.title || viewingJob.name)}
                          style={styles.deleteButton}
                          activeOpacity={0.6}
                          hitSlop={HIT_SLOP}
                        >
                          <Trash2 size={20} color="#ef4444" />
                        </TouchableOpacity>
                      )
                    )}
                  </View>
                ) : (
                  /* Close button for shared jobs (view only) */
                  <TouchableOpacity
                    onPress={onClose}
                    style={[styles.closeFullButton, { backgroundColor: colors.border }]}
                    activeOpacity={0.6}
                  >
                    <Text style={[styles.closeFullButtonText, { color: colors.text }]}>
                      Close
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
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
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#2563eb',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  saveButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
    minHeight: 50,
  },
  closeFullButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  closeFullButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default JobModal;