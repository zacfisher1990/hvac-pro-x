import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Calendar as CalendarIcon, Plus, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { getColors } from '../../constants/theme';
import { auth } from '../../firebase/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useApp } from '../../contexts/AppContext';

// Components
import AnalyticsDashboard from './components/AnalyticsDashboard';
import UpcomingJobsList from './components/UpcomingJobsList';
import CalendarGrid from './components/CalendarGrid';
import JobAssignmentDropdown from './components/JobAssignmentDropdown';
import ScheduledJobCard from './components/ScheduledJobCard';

// Services
import { getUserJobs } from '../jobs/jobsService';
import { getUserEstimates } from '../estimates/estimatesService';
import { getUserInvoices } from '../invoices/invoicesService';
import { getAllJobAssignments, assignJobToDate, removeJobAssignment } from './jobCalendarService';
import { getAllAnalytics } from './analyticsService';
import { migrateExistingJobsToCalendar } from './migrateJobsToCalendar';

const Home = ({ isDarkMode = false, onAddJobClick }) => {
  // Get scroll handler from context
  // const { handleScroll } = useApp();

  // State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [jobs, setJobs] = useState([]);
  const [estimates, setEstimates] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJobDropdown, setShowJobDropdown] = useState(false);
  const [jobAssignments, setJobAssignments] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // Get theme colors
  const colors = getColors(isDarkMode);
  
  const themeColors = {
    bg: colors.mainBg,
    cardBg: colors.cardBg,
    text: colors.text,
    subtext: colors.subtext,
    border: colors.border,
    calendarBg: colors.cardBg,
    calendarBorder: colors.border,
    dayNameText: colors.subtext,
    selectedDay: colors.blue,
    todayBg: colors.hover || (isDarkMode ? '#374151' : '#f3f4f6'),
    emptyDay: isDarkMode ? colors.inputBg : 'transparent',
    jobCardBg: colors.inputBg,
    inputBg: colors.inputBg,
    hover: colors.hover,
    blue: colors.blue,
  };

  const statusColors = {
    'scheduled': colors.blue || '#3b82f6',
    'in-progress': colors.amber || '#f59e0b',
    'completed': colors.green || '#10b981'
  };

  // Load data on auth state change
  const loadAllData = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    
    try {
      // Load all data
      const [userJobs, userEstimates, userInvoices] = await Promise.all([
        getUserJobs().catch(() => []),
        getUserEstimates().catch(() => []),
        getUserInvoices().catch(() => [])
      ]);
      
      setJobs(userJobs);
      setEstimates(userEstimates);
      setInvoices(userInvoices);
      
      // Calculate analytics
      const analyticsData = getAllAnalytics(userJobs, userEstimates, userInvoices);
      setAnalytics(analyticsData);
      
      // Load calendar assignments
      let assignments = await getAllJobAssignments().catch(() => []);
      
      // Clean up orphaned assignments (assignments for jobs that no longer exist)
      const validJobIds = new Set(userJobs.map(job => job.id));
      const orphanedAssignments = assignments.filter(a => !validJobIds.has(a.jobId));
      
      if (orphanedAssignments.length > 0) {
        console.log(`🧹 Cleaning up ${orphanedAssignments.length} orphaned calendar assignments`);
        // Remove orphaned assignments in the background
        Promise.all(
          orphanedAssignments.map(a => removeJobAssignment(a.id).catch(() => {}))
        ).then(() => {
          console.log('✅ Orphaned assignments cleaned up');
        });
        
        // Filter them out immediately for display
        assignments = assignments.filter(a => validJobIds.has(a.jobId));
      }
      
      setJobAssignments(assignments);
      
      // Auto-migration for jobs with dates but no calendar assignments
      const jobsWithDates = userJobs.filter(job => job.date && job.date !== '');
      
      if (jobsWithDates.length > 0) {
        const assignedJobDates = new Set(
          assignments.map(a => `${a.jobId}-${a.date}`)
        );
        
        const needsMigration = jobsWithDates.some(job => 
          !assignedJobDates.has(`${job.id}-${job.date}`)
        );
        
        if (needsMigration) {
          const result = await migrateExistingJobsToCalendar();
          
          if (result.success && result.migrated > 0) {
            const updatedAssignments = await getAllJobAssignments();
            // Filter again after migration
            setJobAssignments(updatedAssignments.filter(a => validJobIds.has(a.jobId)));
          }
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }, []);

  // Initial load on auth state change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await loadAllData();
      } else {
        setJobs([]);
        setEstimates([]);
        setInvoices([]);
        setJobAssignments([]);
        setAnalytics(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadAllData]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (auth.currentUser && !loading) {
        console.log('📊 Home screen focused, refreshing data...');
        loadAllData();
      }
    }, [loadAllData, loading])
  );

  // Calendar helpers
  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  
  const isSameDay = (date1, date2) => {
    if (!date1 || !date2) return false;
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  };

  const isToday = (date) => isSameDay(date, new Date());

  const formatDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  // Data
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  
  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
  }

  // Get jobs for a date from assignments
  const getJobsForDateFromAssignments = (date) => {
    const dateStr = formatDateString(date);
    const assignmentsForDate = jobAssignments.filter(a => a.date === dateStr);
    
    return assignmentsForDate.map(assignment => {
      const job = jobs.find(j => j.id === assignment.jobId);
      return job ? { ...job, assignmentId: assignment.id } : null;
    }).filter(Boolean);
  };

  const getJobsForDate = (date) => getJobsForDateFromAssignments(date);
  const hasJobsOnDate = (date) => getJobsForDateFromAssignments(date).length > 0;

  const selectedDayJobs = getJobsForDate(selectedDate);
  
  // Upcoming jobs
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const upcomingJobs = jobAssignments
    .map(assignment => {
      const job = jobs.find(j => j.id === assignment.jobId);
      if (!job) return null;
      
      const assignmentDate = new Date(assignment.date + 'T00:00:00');
      
      return {
        ...job,
        dateObj: assignmentDate,
        assignmentId: assignment.id,
        assignmentDate: assignment.date
      };
    })
    .filter(item => {
      if (!item) return false;
      // Include today and future dates
      if (item.dateObj < today) return false;
      // Exclude completed jobs (check actual job status, not cached)
      if (item.status === 'completed') return false;
      return true;
    })
    .sort((a, b) => a.dateObj - b.dateObj)
    .slice(0, 5);

  // Available jobs for dropdown - only show jobs that actually exist and are active
  const availableJobs = jobs.filter(job => 
    job && job.id && (job.status === 'scheduled' || job.status === 'in-progress')
  );

  // Handlers
  const handleToggleJobDropdown = () => setShowJobDropdown(!showJobDropdown);

  const handleAssignJob = async (job) => {
    try {
      const formattedDate = formatDateString(selectedDate);
      
      await assignJobToDate(job.id, formattedDate, {
        title: job.title || job.name,
        client: job.client,
        status: job.status
      });
      
      const updatedAssignments = await getAllJobAssignments();
      // Filter to only valid jobs
      const validJobIds = new Set(jobs.map(j => j.id));
      setJobAssignments(updatedAssignments.filter(a => validJobIds.has(a.jobId)));
      setShowJobDropdown(false);
    } catch (error) {
      console.error('❌ Error assigning job:', error);
      Alert.alert('Error', 'Failed to assign job. Please try again.');
    }
  };

  const handleCreateNewJob = () => {
    if (onAddJobClick) {
      const formattedDate = formatDateString(selectedDate);
      onAddJobClick(formattedDate);
      setShowJobDropdown(false);
    }
  };

  const handleUpdateJobTime = async (jobId, newTime) => {
    try {
      const { updateJob } = await import('../jobs/jobsService');
      await updateJob(jobId, { time: newTime });
      
      setJobs(prevJobs => 
        prevJobs.map(j => j.id === jobId ? { ...j, time: newTime } : j)
      );
    } catch (error) {
      console.error('❌ Error updating job time:', error);
      Alert.alert('Error', 'Failed to update time');
    }
  };

  const styles = getStyles(isDarkMode, themeColors);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: themeColors.bg }]}>
        <ActivityIndicator size="large" color={themeColors.blue} />
        <Text style={[styles.loadingText, { color: themeColors.subtext }]}>
          Loading...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: themeColors.bg }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      // onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      {/* Upcoming Jobs */}
      <UpcomingJobsList 
        upcomingJobs={upcomingJobs}
        colors={themeColors}
        statusColors={statusColors}
      />

      {/* Calendar */}
      <View style={[styles.calendarCard, { 
        backgroundColor: themeColors.calendarBg,
        borderColor: themeColors.calendarBorder 
      }]}>
        <View style={styles.calendarHeader}>
          <Text style={[styles.calendarMonth, { color: themeColors.text }]}>
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </Text>
          <View style={styles.calendarNavigation}>
            <TouchableOpacity
              onPress={previousMonth}
              style={[styles.navButton, { borderColor: themeColors.border }]}
              activeOpacity={0.7}
            >
              <ChevronLeft size={20} color={themeColors.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={nextMonth}
              style={[styles.navButton, { borderColor: themeColors.border }]}
              activeOpacity={0.7}
            >
              <ChevronRight size={20} color={themeColors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <CalendarGrid
          currentDate={currentDate}
          selectedDate={selectedDate}
          calendarDays={calendarDays}
          dayNames={dayNames}
          colors={themeColors}
          isSameDay={isSameDay}
          isToday={isToday}
          hasJobsOnDate={hasJobsOnDate}
          getJobsForDate={getJobsForDate}
          setSelectedDate={setSelectedDate}
          statusColors={statusColors}
        />
      </View>

      {/* Jobs for Selected Date */}
      <View style={[styles.selectedDateCard, { 
        backgroundColor: themeColors.cardBg,
        borderColor: themeColors.border 
      }]}>
        <View style={styles.selectedDateHeader}>
          <Text style={[styles.selectedDateTitle, { color: themeColors.text }]}>
            {isSameDay(selectedDate, new Date()) 
              ? 'Today' 
              : selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
          </Text>
          <View style={styles.headerRight}>
            <View style={[styles.jobCountBadge, { backgroundColor: themeColors.bg }]}>
              <Text style={[styles.jobCountText, { color: themeColors.subtext }]}>
                {selectedDayJobs.length} {selectedDayJobs.length === 1 ? 'job' : 'jobs'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleToggleJobDropdown}
              style={[styles.addJobButton, { backgroundColor: themeColors.selectedDay }]}
              activeOpacity={0.8}
            >
              <Plus size={14} color="#ffffff" />
              <Text style={styles.addJobButtonText}>Add Job</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Job Assignment Dropdown */}
        <JobAssignmentDropdown
          showDropdown={showJobDropdown}
          availableJobs={availableJobs}
          onCreateNewJob={handleCreateNewJob}
          onAssignJob={handleAssignJob}
          onClose={() => setShowJobDropdown(false)}
          colors={themeColors}
        />

        {selectedDayJobs.length === 0 ? (
          <View style={styles.emptyState}>
            <CalendarIcon size={48} color={themeColors.subtext} style={{ opacity: 0.3 }} />
            <Text style={[styles.emptyText, { color: themeColors.subtext }]}>
              No jobs scheduled for this day
            </Text>
          </View>
        ) : (
          <View style={styles.jobsList}>
            {selectedDayJobs.map(job => (
              <ScheduledJobCard
                key={job.assignmentId || job.id}
                job={job}
                colors={themeColors}
                statusColors={statusColors}
                onUpdateTime={handleUpdateJobTime}
              />
            ))}
          </View>
        )}
      </View>

      {/* Analytics Dashboard */}
      {analytics && (
        <AnalyticsDashboard 
          analytics={analytics}
          colors={themeColors}
          isDarkMode={isDarkMode}
        />
      )}
    </ScrollView>
  );
};

const getStyles = (isDarkMode, colors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  calendarCard: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  calendarMonth: {
    fontSize: 18,
    fontWeight: '600',
  },
  calendarNavigation: {
    flexDirection: 'row',
    gap: 8,
  },
  navButton: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedDateCard: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  selectedDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  selectedDateTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  jobCountBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  jobCountText: {
    fontSize: 12,
  },
  addJobButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addJobButtonText: {
    color: '#ffffff',
    fontSize: 12,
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
    gap: 12,
  },
});

export default Home; 