import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';

const CalendarGrid = ({ 
  currentDate,
  selectedDate,
  calendarDays,
  dayNames,
  colors,
  isSameDay,
  isToday,
  hasJobsOnDate,
  getJobsForDate,
  setSelectedDate,
  statusColors
}) => {
  return (
    <View>
      {/* Day Names */}
      <View style={styles.dayNamesRow}>
        {dayNames.map(day => (
          <View key={day} style={styles.dayNameCell}>
            <Text style={[styles.dayNameText, { color: colors.dayNameText || colors.subtext }]}>
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarGrid}>
        {calendarDays.map((date, index) => {
          if (!date) {
            return (
              <View
                key={`empty-${index}`}
                style={[styles.emptyDay, { backgroundColor: colors.emptyDay || 'transparent' }]}
              />
            );
          }

          const isSelected = isSameDay(date, selectedDate);
          const isTodayDate = isToday(date);
          const hasJobs = hasJobsOnDate(date);
          const jobsForDate = hasJobs ? getJobsForDate(date) : [];

          return (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedDate(date)}
              style={[
                styles.calendarDay,
                {
                  backgroundColor: isSelected 
                    ? (colors.selectedDay || colors.blue)
                    : isTodayDate 
                      ? (colors.todayBg || colors.hover)
                      : 'transparent',
                }
              ]}
              activeOpacity={0.7}
            >
              <Text style={[
                styles.dayNumber,
                {
                  color: isSelected ? '#ffffff' : colors.text,
                  fontWeight: (isSelected || isTodayDate) ? '600' : '400'
                }
              ]}>
                {date.getDate()}
              </Text>
              
              {/* Job Indicators */}
              {hasJobs && (
                <View style={styles.jobIndicators}>
                  {jobsForDate.slice(0, 3).map((job, idx) => (
                    <View
                      key={job.id || job.assignmentId || idx}
                      style={[
                        styles.jobIndicator,
                        {
                          backgroundColor: isSelected 
                            ? '#ffffff' 
                            : (statusColors[job.status] || colors.blue)
                        }
                      ]}
                    />
                  ))}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dayNamesRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayNameCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  dayNameText: {
    fontSize: 12,
    fontWeight: '600',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyDay: {
    width: '14.28%', // 100% / 7 days
    minHeight: 44,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
  },
  calendarDay: {
    width: '14.28%',
    minHeight: 44,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  dayNumber: {
    fontSize: 15,
    lineHeight: 20,
  },
  jobIndicators: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 6 : 4,
    flexDirection: 'row',
    gap: 2,
  },
  jobIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});

export default CalendarGrid;