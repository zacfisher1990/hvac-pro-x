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
import { X } from 'lucide-react-native';
import EstimateForm from './EstimateForm';

// Minimum touch target size (Apple recommends 44x44)
const TOUCH_TARGET_SIZE = 44;
const HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 };

const EstimateModal = ({
  editingEstimate,
  onSave,
  onCancel,
  onDelete,
  isDarkMode,
  colors,
  isNewEstimate = false
}) => {
  // Don't render if neither editingEstimate nor isNewEstimate is true
  const isVisible = editingEstimate !== null || isNewEstimate;
  
  if (!isVisible) return null;

  const modalTitle = isNewEstimate ? 'New Estimate' : 'Edit Estimate';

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
                <EstimateForm
                  isDarkMode={isDarkMode}
                  editingEstimate={editingEstimate}
                  onSave={onSave}
                  onCancel={onCancel}
                  onDelete={onDelete}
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
});

export default EstimateModal;