import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Pressable, ScrollView } from 'react-native';
import { Plus } from 'lucide-react-native';

const JobAssignmentDropdown = ({
  showDropdown,
  availableJobs = [],
  onCreateNewJob,
  onAssignJob,
  onClose,
  colors
}) => {
  if (!showDropdown) return null;

  return (
    <Modal
      visible={showDropdown}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.dropdownPositioner}>
          <Pressable 
            style={[styles.dropdown, {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }]}
            onPress={(e) => e.stopPropagation()}
          >
            <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
              {/* Create New Job Option */}
              <TouchableOpacity
                onPress={onCreateNewJob}
                style={[styles.createNewButton, { borderBottomColor: colors.border }]}
                activeOpacity={0.7}
              >
                <Plus size={16} color={colors.selectedDay || colors.blue} />
                <Text style={[styles.createNewText, { color: colors.selectedDay || colors.blue }]}>
                  Create New Job
                </Text>
              </TouchableOpacity>

              {/* Available Jobs List */}
              {availableJobs.length > 0 ? (
                <>
                  <View style={[styles.sectionHeader, { backgroundColor: colors.inputBg }]}>
                    <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
                      Assign Existing Job
                    </Text>
                  </View>
                  
                  {availableJobs.map(job => (
                    <TouchableOpacity
                      key={job.id}
                      onPress={() => onAssignJob(job)}
                      style={[styles.jobItem, { borderTopColor: colors.border }]}
                      activeOpacity={0.7}
                    >
                      <Text 
                        style={[styles.jobTitle, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {job.title || job.name}
                      </Text>
                      {job.client && (
                        <Text 
                          style={[styles.jobClient, { color: colors.subtext }]}
                          numberOfLines={1}
                        >
                          {job.client}
                        </Text>
                      )}
                      <Text style={[
                        styles.jobStatus,
                        { color: job.status === 'scheduled' ? '#3b82f6' : '#f59e0b' }
                      ]}>
                        {job.status === 'in-progress' ? 'In Progress' : 'Scheduled'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </>
              ) : (
                <View style={styles.emptyState}>
                  <Text style={[styles.emptyText, { color: colors.subtext }]}>
                    No unscheduled jobs available
                  </Text>
                </View>
              )}
            </ScrollView>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownPositioner: {
    width: '80%',
    maxWidth: 300,
  },
  dropdown: {
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: 350,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  scrollContainer: {
    maxHeight: 350,
  },
  createNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderBottomWidth: 1,
  },
  createNewText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionHeader: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  jobItem: {
    padding: 14,
    borderTopWidth: 1,
  },
  jobTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  jobClient: {
    fontSize: 12,
    marginBottom: 4,
  },
  jobStatus: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyState: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});

export default JobAssignmentDropdown;