import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Calendar as CalendarIcon } from 'lucide-react-native';

const UpcomingJobsList = ({ 
  upcomingJobs = [], 
  colors, 
  statusColors 
}) => {
  return (
    <View style={[styles.container, { 
      backgroundColor: colors.cardBg,
      borderColor: colors.border 
    }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Upcoming Jobs
        </Text>
      </View>

      {upcomingJobs.length === 0 ? (
        <View style={styles.emptyState}>
          <CalendarIcon size={48} color={colors.subtext} style={{ opacity: 0.3 }} />
          <Text style={[styles.emptyText, { color: colors.subtext }]}>
            No upcoming jobs scheduled
          </Text>
        </View>
      ) : (
        <View style={styles.jobsList}>
          {upcomingJobs.map(job => (
            <View
              key={job.assignmentId || job.id}
              style={[styles.jobItem, {
                backgroundColor: colors.jobCardBg || colors.inputBg,
                borderColor: colors.border,
                borderLeftColor: statusColors[job.status] || colors.blue
              }]}
            >
              <View style={styles.jobInfo}>
                <Text 
                  style={[styles.jobTitle, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {job.title || job.name}
                </Text>
                <View style={styles.jobDateRow}>
                  <CalendarIcon size={12} color={colors.subtext} />
                  <Text style={[styles.jobDate, { color: colors.subtext }]}>
                    {job.dateObj?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {job.time && ` • ${job.time}`}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  emptyText: {
    marginTop: 8,
    fontSize: 14,
  },
  jobsList: {
    gap: 8,
  },
  jobItem: {
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderLeftWidth: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  jobDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jobDate: {
    fontSize: 12,
  },
});

export default UpcomingJobsList;