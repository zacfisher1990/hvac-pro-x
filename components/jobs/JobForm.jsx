import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  ScrollView,
  StyleSheet,
  Platform
} from 'react-native';
import { TouchableOpacity } from 'react-native';
import { X, Calendar, Clock } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import EstimateSelector from './EstimateSelector';
import PhotoUploader from './PhotoUploader';
import TechnicianInvite from '../invitations/TechnicianInvite';

// Minimum touch target size (Apple recommends 44x44)
const TOUCH_TARGET_SIZE = 44;
const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

const JobForm = ({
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
  isDarkMode,
  colors,
  onAddTechnician,
  onRemoveTechnician,
  isSharedJob = false
}) => {
  // State for showing date/time pickers
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Calculate total cost from all linked estimates
  const calculateTotalFromEstimates = () => {
    if (!linkedEstimates || linkedEstimates.length === 0) return 0;
    return linkedEstimates.reduce((total, estimate) => {
      const estimateTotal = estimate.total || estimate.estimatedCost || 0;
      return total + Number(estimateTotal);
    }, 0);
  };

  const totalFromEstimates = calculateTotalFromEstimates();

  const inputStyle = {
    backgroundColor: colors.inputBg || colors.cardBg,
    borderColor: colors.border,
    color: colors.text,
  };

  // Parse date string to Date object
  const getDateValue = () => {
    if (formData.date) {
      const parsed = new Date(formData.date);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return new Date();
  };

  // Parse time string to Date object
  const getTimeValue = () => {
    const now = new Date();
    if (formData.time) {
      const [hours, minutes] = formData.time.split(':');
      if (hours && minutes) {
        now.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
      }
    }
    return now;
  };

  // Handle date change
  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event.type === 'set' && selectedDate) {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      setFormData(prev => ({...prev, date: formattedDate}));
    }
    if (Platform.OS === 'ios' && event.type === 'dismissed') {
      setShowDatePicker(false);
    }
  };

  // Handle time change
  const onTimeChange = (event, selectedTime) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (event.type === 'set' && selectedTime) {
      const hours = String(selectedTime.getHours()).padStart(2, '0');
      const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
      const formattedTime = `${hours}:${minutes}`;
      setFormData(prev => ({...prev, time: formattedTime}));
    }
    if (Platform.OS === 'ios' && event.type === 'dismissed') {
      setShowTimePicker(false);
    }
  };

  // Format date for display
  const formatDateDisplay = (dateString) => {
    if (!dateString) return 'Select date';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Select date';
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Format time for display
  const formatTimeDisplay = (timeString) => {
    if (!timeString) return 'Select time';
    const [hours, minutes] = timeString.split(':');
    if (!hours || !minutes) return 'Select time';
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <View style={styles.container}>
      {/* Shared Job Notice */}
      {isSharedJob && (
        <View style={styles.sharedNotice}>
          <Text style={styles.sharedNoticeText}>
            ⚡ This is a shared job. You can view details and clock in/out, but cannot edit job information.
          </Text>
        </View>
      )}

      {/* Job Title */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>
          Job Title <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          placeholder="Enter job title"
          placeholderTextColor={colors.subtext}
          value={formData.title}
          onChangeText={(text) => setFormData(prev => ({...prev, title: text}))}
          editable={!isSharedJob}
          style={[styles.input, inputStyle, isSharedJob && styles.disabledInput]}
        />
      </View>

      {/* Client Name */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>
          Client Name <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          placeholder="Enter client name"
          placeholderTextColor={colors.subtext}
          value={formData.client}
          onChangeText={(text) => setFormData(prev => ({...prev, client: text}))}
          editable={!isSharedJob}
          style={[styles.input, inputStyle, isSharedJob && styles.disabledInput]}
        />
      </View>

      {/* Location */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>Location</Text>
        <TextInput
          placeholder="Enter location"
          placeholderTextColor={colors.subtext}
          value={formData.location}
          onChangeText={(text) => setFormData(prev => ({...prev, location: text}))}
          editable={!isSharedJob}
          style={[styles.input, inputStyle, isSharedJob && styles.disabledInput]}
        />
      </View>

      {/* Start Date and Time */}
      <View style={styles.rowContainer}>
        {/* Date Picker */}
        <View style={[styles.fieldContainer, { flex: 1 }]}>
          <Text style={[styles.label, { color: colors.text }]}>Start Date</Text>
          <TouchableOpacity
            onPress={() => !isSharedJob && setShowDatePicker(true)}
            disabled={isSharedJob}
            style={[
              styles.input, 
              styles.pickerButton,
              inputStyle, 
              isSharedJob && styles.disabledInput
            ]}
            activeOpacity={0.6}
          >
            <Text style={[
              styles.pickerButtonText,
              { color: formData.date ? colors.text : colors.subtext }
            ]}>
              {formatDateDisplay(formData.date)}
            </Text>
            <Calendar size={20} color={colors.subtext} />
          </TouchableOpacity>
        </View>

        {/* Time Picker */}
        <View style={[styles.fieldContainer, { flex: 1 }]}>
          <Text style={[styles.label, { color: colors.text }]}>Time</Text>
          <TouchableOpacity
            onPress={() => !isSharedJob && setShowTimePicker(true)}
            disabled={isSharedJob}
            style={[
              styles.input, 
              styles.pickerButton,
              inputStyle, 
              isSharedJob && styles.disabledInput
            ]}
            activeOpacity={0.6}
          >
            <Text style={[
              styles.pickerButtonText,
              { color: formData.time ? colors.text : colors.subtext }
            ]}>
              {formatTimeDisplay(formData.time)}
            </Text>
            <Clock size={20} color={colors.subtext} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <View>
          {Platform.OS === 'ios' && (
            <View style={styles.pickerHeader}>
              <TouchableOpacity 
                onPress={() => setShowDatePicker(false)}
                style={styles.pickerDoneButtonContainer}
                activeOpacity={0.6}
                hitSlop={HIT_SLOP}
              >
                <Text style={styles.pickerDoneButton}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
          <DateTimePicker
            value={getDateValue()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            themeVariant={isDarkMode ? 'dark' : 'light'}
          />
        </View>
      )}

      {/* Time Picker Modal */}
      {showTimePicker && (
        <View>
          {Platform.OS === 'ios' && (
            <View style={styles.pickerHeader}>
              <TouchableOpacity 
                onPress={() => setShowTimePicker(false)}
                style={styles.pickerDoneButtonContainer}
                activeOpacity={0.6}
                hitSlop={HIT_SLOP}
              >
                <Text style={styles.pickerDoneButton}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
          <DateTimePicker
            value={getTimeValue()}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onTimeChange}
            themeVariant={isDarkMode ? 'dark' : 'light'}
          />
        </View>
      )}

      {/* Technician Invite Section - Only for job owners */}
      {!isSharedJob && (
        <View style={styles.fieldContainer}>
          <TechnicianInvite
          invitedTechnicians={formData.invitedTechnicians || []}
          onAddTechnician={onAddTechnician}
          onRemoveTechnician={onRemoveTechnician}
          isDarkMode={isDarkMode}
          colors={colors}
        />
        </View>
      )}

      {/* Estimate Selector - Only for job owners */}
      {!isSharedJob && (
        <View style={styles.fieldContainer}>
          <EstimateSelector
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
          />
        </View>
      )}

      {/* Estimated Cost - show for shared jobs but disabled */}
      {(!linkedEstimates || linkedEstimates.length === 0) && (
        <View style={styles.fieldContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Estimated Cost</Text>
          <TextInput
            placeholder="$0.00"
            placeholderTextColor={colors.subtext}
            value={formData.estimatedCost}
            onChangeText={(text) => setFormData(prev => ({...prev, estimatedCost: text}))}
            editable={!(linkedEstimates && linkedEstimates.length > 0)}
            keyboardType="decimal-pad"
            style={[
              styles.input, 
              inputStyle,
              linkedEstimates && linkedEstimates.length > 0 && styles.disabledInput
            ]}
          />
          {linkedEstimates && linkedEstimates.length > 0 && (
            <Text style={[styles.costNote, { color: colors.subtext }]}>
              Cost is automatically calculated from linked estimates (${totalFromEstimates.toLocaleString()})
            </Text>
          )}
        </View>
      )}

      {/* Status */}
      <View style={[styles.fieldContainer, { width: '100%' }]}>
        <Text style={[styles.label, { color: colors.text }]}>Status</Text>
        <View style={styles.statusContainer}>
          {['scheduled', 'in-progress', 'completed'].map((status) => {
            const isActive = formData.status === status;
            const statusColors = {
              'scheduled': '#6b7280',
              'in-progress': '#f59e0b',
              'completed': '#10b981'
            };
            const activeColor = statusColors[status];
            
            return (
              <TouchableOpacity
                key={status}
                onPress={() => !isSharedJob && setFormData(prev => ({...prev, status}))}
                disabled={isSharedJob}
                style={[
                  styles.statusButton,
                  isActive && { backgroundColor: activeColor, borderColor: activeColor },
                  isSharedJob && styles.disabledInput
                ]}
                activeOpacity={0.6}
              >
                <Text style={[
                  styles.statusButtonText,
                  isActive && styles.statusButtonTextActive
                ]}>
                  {status === 'in-progress' ? 'In Progress' : 
                   status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Photo Upload Section */}
      <View style={styles.fieldContainer}>
        <PhotoUploader
          photos={formData.photos || []}
          onPhotosChange={(newPhotos) => {
            setFormData(prev => ({...prev, photos: newPhotos}))
          }}
          maxPhotos={30}
          isDarkMode={isDarkMode}
          colors={colors}
        />
      </View>

      {/* Notes */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>Notes</Text>
        <TextInput
          placeholder="Add any additional notes..."
          placeholderTextColor={colors.subtext}
          value={formData.notes}
          onChangeText={(text) => setFormData(prev => ({...prev, notes: text}))}
          editable={!isSharedJob}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          style={[
            styles.input, 
            styles.textArea, 
            inputStyle,
            isSharedJob && styles.disabledInput
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sharedNotice: {
    padding: 12,
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#fcd34d',
    borderRadius: 8,
    marginBottom: 12,
  },
  sharedNoticeText: {
    fontSize: 13,
    color: '#92400e',
  },
  fieldContainer: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  required: {
    color: '#ef4444',
  },
  input: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 15,
    minHeight: 48,
  },
  textArea: {
    minHeight: 80,
  },
  disabledInput: {
    opacity: 0.6,
  },
  rowContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerButtonText: {
    fontSize: 15,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  pickerDoneButtonContainer: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    minHeight: TOUCH_TARGET_SIZE,
    justifyContent: 'center',
  },
  pickerDoneButton: {
    fontSize: 17,
    fontWeight: '600',
    color: '#3b82f6',
  },
  linkedEstimateCard: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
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
    fontSize: 13,
  },
  linkedEstimateActions: {
    flexDirection: 'row',
    gap: 8,
  },
  viewButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 6,
    minHeight: TOUCH_TARGET_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  removeEstimateButton: {
    padding: 10,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: TOUCH_TARGET_SIZE,
    minHeight: TOUCH_TARGET_SIZE,
  },
  totalCard: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
  },
  viewAllButton: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#10b981',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    minHeight: 48,
  },
  viewAllButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  addEstimateButton: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  addEstimateButtonText: {
    color: '#3b82f6',
    fontSize: 15,
    fontWeight: '600',
  },
  costNote: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  statusButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#f9fafb',
  },
  statusButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  statusButtonTextActive: {
    color: '#ffffff',
  },
});

export default JobForm;