import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Clock, MapPin } from 'lucide-react-native';

const ScheduledJobCard = ({ 
  job, 
  colors, 
  statusColors,
  onUpdateTime 
}) => {
  const [editingTime, setEditingTime] = useState(false);
  const [tempTime, setTempTime] = useState('');

  const handleTimePress = () => {
    setEditingTime(true);
    setTempTime(job.time || '08:00');
  };

  const handleTimeSubmit = () => {
    if (tempTime && tempTime !== job.time && onUpdateTime) {
      onUpdateTime(job.id, tempTime);
    }
    setEditingTime(false);
  };

  const handleTimeCancel = () => {
    setEditingTime(false);
    setTempTime('');
  };

  return (
    <View
      style={[styles.container, {
        backgroundColor: colors.jobCardBg || colors.inputBg,
        borderColor: colors.border,
        borderLeftColor: statusColors[job.status] || colors.blue
      }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={[styles.jobTitle, { color: colors.text }]} numberOfLines={1}>
            {job.title || job.name}
          </Text>
          <Text style={[styles.jobClient, { color: colors.subtext }]} numberOfLines={1}>
            {job.client}
          </Text>
        </View>
      </View>
      
      {/* Details */}
      <View style={styles.details}>
        {/* Time Field */}
        <View style={styles.detailRow}>
          <Clock size={14} color={colors.subtext} />
          
          {editingTime ? (
            <View style={styles.timeEditContainer}>
              <TextInput
                value={tempTime}
                onChangeText={setTempTime}
                placeholder="08:00"
                placeholderTextColor={colors.subtext}
                style={[styles.timeInput, {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.selectedDay || colors.blue,
                  color: colors.text
                }]}
                autoFocus
                onSubmitEditing={handleTimeSubmit}
                onBlur={handleTimeSubmit}
              />
              <TouchableOpacity onPress={handleTimeCancel} style={styles.cancelButton}>
                <Text style={[styles.cancelText, { color: colors.subtext }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={handleTimePress}
              style={[styles.timeButton, { borderColor: colors.border }]}
            >
              <Text style={[
                styles.timeText, 
                { color: job.time ? colors.text : colors.subtext }
              ]}>
                {job.time || 'Set time'}
              </Text>
              {job.time && (
                <Text style={[styles.editHint, { color: colors.subtext }]}>
                  (tap to edit)
                </Text>
              )}
            </TouchableOpacity>
          )}
          
          {job.duration && !editingTime && (
            <Text style={[styles.duration, { color: colors.subtext }]}>
              ({job.duration})
            </Text>
          )}
        </View>
        
        {/* Location */}
        {job.location && (
          <View style={styles.detailRow}>
            <MapPin size={14} color={colors.subtext} />
            <Text style={[styles.detailText, { color: colors.subtext }]} numberOfLines={1}>
              {job.location}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderLeftWidth: 4,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  headerInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  jobClient: {
    fontSize: 14,
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    flex: 1,
  },
  timeEditContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  timeInput: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 6,
    fontSize: 14,
    minWidth: 80,
  },
  cancelButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  cancelText: {
    fontSize: 12,
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  editHint: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  duration: {
    fontSize: 12,
  },
});

export default ScheduledJobCard;