import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Briefcase } from 'lucide-react-native';
import JobCard from './JobCard';

// Utility function - sort jobs by date
const sortJobsByDate = (jobs) => {
  return [...jobs].sort((a, b) => {
    // First, prioritize clocked-in jobs
    if (a.clockedIn && !b.clockedIn) return -1;
    if (!a.clockedIn && b.clockedIn) return 1;
    
    // Then sort by date
    const dateA = a.date ? new Date(a.date) : new Date(0);
    const dateB = b.date ? new Date(b.date) : new Date(0);
    
    // For scheduled jobs, sort ascending (upcoming first)
    if (a.status === 'scheduled' && b.status === 'scheduled') {
      return dateA - dateB;
    }
    
    // Default: sort by creation date descending (newest first)
    const createdA = a.createdAt ? new Date(a.createdAt) : dateA;
    const createdB = b.createdAt ? new Date(b.createdAt) : dateB;
    
    return createdB - createdA;
  });
};

const JobsList = ({
  filteredJobs,
  searchQuery,
  activeStatusTab,
  statusConfig,
  statusDropdownOpen,
  setStatusDropdownOpen,
  onUpdateStatus,
  onViewJob,
  onViewEstimate,
  onViewInvoice,
  onClockInOut,
  onHideSharedJob,
  onOpenPhotoFullscreen,
  estimates,
  isDarkMode,
  colors,
  onShowToast
}) => {
  if (filteredJobs.length === 0) {
    return (
      <View style={[
        styles.emptyContainer,
        { 
          backgroundColor: colors.cardBg,
          borderColor: colors.border 
        }
      ]}>
        <Briefcase 
          size={48} 
          color={colors.subtext}
          style={styles.emptyIcon}
        />
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          {searchQuery 
            ? 'No jobs match your search.' 
            : activeStatusTab === 'all' 
              ? 'No jobs yet. Add your first job above!' 
              : `No ${statusConfig[activeStatusTab]?.label.toLowerCase()} jobs.`
          }
        </Text>
      </View>
    );
  }

  return (
    <View>
      {sortJobsByDate(filteredJobs).map((job) => (
        <JobCard
          key={job.id}
          job={job}
          statusConfig={statusConfig}
          statusDropdownOpen={statusDropdownOpen}
          setStatusDropdownOpen={setStatusDropdownOpen}
          onUpdateStatus={onUpdateStatus}
          onViewJob={onViewJob}
          onViewEstimate={onViewEstimate}
          onViewInvoice={onViewInvoice}
          onClockInOut={onClockInOut}
          onHideSharedJob={onHideSharedJob}
          onOpenPhotoFullscreen={onOpenPhotoFullscreen}
          isDarkMode={isDarkMode}
          colors={colors}
          estimates={estimates}
          onShowToast={onShowToast}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  emptyContainer: {
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 16,
  },
  emptyIcon: {
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});

export default JobsList;