// app/(tabs)/timecard.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  TextInput,
  Modal,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  Alert
} from 'react-native';
import { 
  Clock, 
  ChevronRight, 
  ChevronLeft,
  Calendar, 
  Briefcase, 
  ArrowLeft, 
  Download, 
  Mail,
  X,
  Share2
} from 'lucide-react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useFocusEffect } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import { auth, db, functions } from '../../firebase/firebase';
import { collection, query, where, getDocs, collectionGroup } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import Toast from '../../components/common/Toast';


/**
 * Time Card Screen
 */

// Get user jobs (inline service function)
// FIXED: Query from user's jobs subcollection, not root 'jobs' collection
const getUserJobs = async () => {
  const user = auth.currentUser;
  if (!user) return [];

  try {
    // Get user's own jobs from their subcollection
    const userJobsRef = collection(db, 'users', user.uid, 'jobs');
    const ownJobsSnapshot = await getDocs(userJobsRef);
    
    const ownJobs = ownJobsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      isSharedJob: false
    }));

    console.log(`📊 [TimeCard] Loaded ${ownJobs.length} own jobs`);
    
    // Debug: Log jobs with work sessions
    const jobsWithSessions = ownJobs.filter(job => job.workSessions && job.workSessions.length > 0);
    console.log(`📊 [TimeCard] ${jobsWithSessions.length} jobs have work sessions:`);
    jobsWithSessions.forEach(job => {
      console.log(`  ✅ ${job.title}: ${job.workSessions.length} sessions`);
    });

    // Also try to get shared jobs (jobs where user is in sharedWith array)
    // These are stored in OTHER users' subcollections
    let sharedJobs = [];
    try {
      const sharedJobsQuery = query(
        collectionGroup(db, 'jobs'),
        where('sharedWith', 'array-contains', user.uid)
      );
      const sharedSnapshot = await getDocs(sharedJobsQuery);
      sharedJobs = sharedSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        isSharedJob: true
      }));
      if (sharedJobs.length > 0) {
        console.log(`📊 [TimeCard] Loaded ${sharedJobs.length} shared jobs`);
      }
    } catch (error) {
      // collectionGroup requires a Firestore index - if not set up, just skip shared jobs
      console.log('[TimeCard] Shared jobs query skipped (may need Firestore index)');
    }

    return [...ownJobs, ...sharedJobs];
  } catch (error) {
    console.error('[TimeCard] Error loading jobs:', error);
    return [];
  }
};

// Email validation
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export default function TimeCardScreen() {
  const { isDarkMode, handleScroll } = useApp();
  const colors = getColors(isDarkMode);
  
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');
  const [emailError, setEmailError] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [toast, setToast] = useState(null);

  // Load jobs when screen comes into focus (refreshes after clocking out)
  useFocusEffect(
    useCallback(() => {
      const loadJobs = async () => {
        setLoading(true);
        try {
          if (auth.currentUser) {
            const userJobs = await getUserJobs();
            setJobs(userJobs);
            console.log('🔄 [TimeCard] Refreshed with', userJobs.length, 'jobs');
          }
        } catch (error) {
          console.error('[TimeCard] Error loading jobs:', error);
        } finally {
          setLoading(false);
        }
      };

      loadJobs();
    }, [])
  );

  // Helper function to get the start of the week (Monday)
  const getWeekStart = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() + diff);
    weekStart.setHours(0, 0, 0, 0);
    return weekStart;
  };

  // Helper function to get the end of the week (Sunday)
  const getWeekEnd = (weekStart) => {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);
    return weekEnd;
  };

  // Format week range for display
  const formatWeekRange = (weekStart) => {
    const weekEnd = getWeekEnd(weekStart);
    const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' });
    const startDay = weekStart.getDate();
    const endDay = weekEnd.getDate();
    const year = weekStart.getFullYear();

    if (startMonth === endMonth) {
      return `${startMonth} ${startDay} - ${endDay}, ${year}`;
    } else {
      return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
    }
  };

  // Process all work sessions and group by week
  const weeklyData = useMemo(() => {
    const weeksMap = new Map();

    jobs.forEach(job => {
      if (!job.workSessions || job.workSessions.length === 0) return;

      job.workSessions.forEach(session => {
        if (!session.startTime || !session.endTime) return;

        const sessionStart = new Date(session.startTime);
        const weekStart = getWeekStart(sessionStart);
        const weekKey = weekStart.toISOString();

        if (!weeksMap.has(weekKey)) {
          weeksMap.set(weekKey, {
            weekStart,
            weekKey,
            sessions: [],
            totalHours: 0,
            jobsWorked: new Set()
          });
        }

        const weekData = weeksMap.get(weekKey);
        const sessionDuration = (new Date(session.endTime) - new Date(session.startTime)) / (1000 * 60 * 60);
        
        weekData.sessions.push({
          ...session,
          jobId: job.id,
          jobTitle: job.title || job.name,
          jobClient: job.client,
          duration: sessionDuration
        });
        weekData.totalHours += sessionDuration;
        weekData.jobsWorked.add(job.id);
      });
    });

    const weeksArray = Array.from(weeksMap.values()).map(week => ({
      ...week,
      jobsWorked: week.jobsWorked.size
    }));

    weeksArray.sort((a, b) => b.weekStart - a.weekStart);

    return weeksArray;
  }, [jobs]);

  // Get detailed breakdown for selected week
  const getWeekDetails = (weekData) => {
    const dailyBreakdown = {};
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayIndexMap = [1, 2, 3, 4, 5, 6, 0];

    daysOfWeek.forEach((day, index) => {
      dailyBreakdown[index] = {
        dayName: day,
        dayIndex: dayIndexMap[index],
        sessions: [],
        totalHours: 0
      };
    });

    weekData.sessions.forEach(session => {
      const sessionDate = new Date(session.startTime);
      const dayOfWeek = sessionDate.getDay();
      const ourIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      
      dailyBreakdown[ourIndex].sessions.push(session);
      dailyBreakdown[ourIndex].totalHours += session.duration;
    });

    return dailyBreakdown;
  };

  // Format time for display
  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Format hours
  const formatHours = (hours) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  // Toast helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Generate HTML for PDF
  const generateTimeCardHTML = (weekData, dailyBreakdown, userInfo) => {
    const weekRange = formatWeekRange(weekData.weekStart);
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    let dailyHTML = '';
    daysOfWeek.forEach((day, index) => {
      const dayData = dailyBreakdown[index];
      const hasHours = dayData.totalHours > 0;
      
      dailyHTML += `
        <div style="margin-bottom: 16px;">
          <div style="background: #f9fafb; padding: 8px 12px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
            <strong>${day}</strong>
            <span style="color: ${hasHours ? '#10b981' : '#9ca3af'}; font-weight: 600;">
              ${hasHours ? formatHours(dayData.totalHours) : 'No hours'}
            </span>
          </div>
          ${dayData.sessions.length === 0 ? `
            <p style="color: #9ca3af; font-size: 12px; margin: 8px 0 0 12px;">No work sessions</p>
          ` : dayData.sessions.map(session => `
            <div style="margin: 8px 0 0 12px; padding: 8px; border: 1px solid #e5e7eb; border-radius: 6px;">
              <div style="display: flex; justify-content: space-between;">
                <strong style="font-size: 14px;">${session.jobTitle || 'Untitled Job'}</strong>
                <span style="color: #3b82f6; font-weight: 600;">${formatHours(session.duration)}</span>
              </div>
              <div style="color: #9ca3af; font-size: 12px; margin-top: 4px;">
                ${formatTime(session.startTime)} - ${formatTime(session.endTime)}
                ${session.jobClient ? ` • ${session.jobClient}` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Time Card - ${weekRange}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; color: #374151; }
          .header { background: #3b82f6; color: white; padding: 20px; margin: -20px -20px 20px -20px; }
          .header h1 { margin: 0 0 5px 0; font-size: 20px; }
          .header p { margin: 0; opacity: 0.9; font-size: 14px; }
          .summary { background: #f9fafb; border: 1px solid #3b82f6; border-radius: 8px; padding: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; }
          .summary-item { text-align: center; }
          .summary-label { font-size: 12px; color: #6b7280; }
          .summary-value { font-size: 18px; font-weight: 700; color: #374151; }
          .summary-value.green { color: #10b981; }
          h2 { font-size: 16px; margin: 20px 0 12px 0; }
          .signature { margin-top: 40px; display: flex; justify-content: space-between; }
          .signature-box { width: 45%; }
          .signature-line { border-top: 1px solid #9ca3af; margin-top: 40px; padding-top: 8px; font-size: 12px; color: #6b7280; }
          .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${userInfo.companyName || 'HVAC Pro X'}</h1>
          <p>${userInfo.email || ''}</p>
        </div>

        <h1 style="color: #3b82f6; margin-bottom: 5px;">WEEKLY TIME CARD</h1>
        <p style="font-size: 16px; font-weight: 600; margin: 0 0 5px 0;">${weekRange}</p>
        ${userInfo.name ? `<p style="color: #6b7280; font-size: 14px; margin: 0;">Employee: ${userInfo.name}</p>` : ''}

        <div class="summary">
          <div class="summary-item">
            <div class="summary-label">Total Jobs</div>
            <div class="summary-value">${weekData.jobsWorked}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Total Sessions</div>
            <div class="summary-value">${weekData.sessions.length}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Total Hours</div>
            <div class="summary-value green">${formatHours(weekData.totalHours)}</div>
          </div>
        </div>

        <h2>Daily Breakdown</h2>
        ${dailyHTML}

        <div class="signature">
          <div class="signature-box">
            <div class="signature-line">Employee Signature / Date</div>
          </div>
          <div class="signature-box">
            <div class="signature-line">Supervisor Signature / Date</div>
          </div>
        </div>

        <div class="footer">
          Generated: ${new Date().toLocaleString()} • HVAC Pro X
        </div>
      </body>
      </html>
    `;
  };

  // Handle share/download PDF
  const handleSharePDF = async () => {
    try {
      setGeneratingPDF(true);
      
      const dailyBreakdown = getWeekDetails(selectedWeek);
      const userInfo = {
        name: auth.currentUser?.displayName || '',
        email: auth.currentUser?.email || '',
        companyName: 'HVAC Pro X'
      };

      const html = generateTimeCardHTML(selectedWeek, dailyBreakdown, userInfo);
      
      // Generate PDF
      const { uri } = await Print.printToFileAsync({ html });
      
      // Check if sharing is available
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share Time Card',
          UTI: 'com.adobe.pdf'
        });
        showToast('Time card ready to share!', 'success');
      } else {
        showToast('Sharing is not available on this device', 'error');
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      showToast('Failed to generate time card. Please try again.', 'error');
    } finally {
      setGeneratingPDF(false);
    }
  };

  // Handle open email modal
  const handleOpenEmailModal = () => {
    setEmailAddress(auth.currentUser?.email || '');
    setEmailError('');
    setShowEmailModal(true);
  };

  // Handle send email
  const handleSendEmail = async () => {
    if (!emailAddress.trim()) {
      setEmailError('Please enter an email address');
      return;
    }

    if (!isValidEmail(emailAddress)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    setSendingEmail(true);
    setEmailError('');

    try {
      const dailyBreakdown = getWeekDetails(selectedWeek);
      const userInfo = {
        name: auth.currentUser?.displayName || '',
        email: auth.currentUser?.email || '',
        companyName: 'HVAC Pro X'
      };

      const html = generateTimeCardHTML(selectedWeek, dailyBreakdown, userInfo);
      
      // Generate PDF and get base64
      const { uri } = await Print.printToFileAsync({ html });
      
      // For email, we'd use a Cloud Function
      // This is a placeholder - you'd need to implement the actual email sending
      const sendEmail = httpsCallable(functions, 'sendTimeCardEmail');
      
      await sendEmail({
        recipientEmail: emailAddress,
        recipientName: '',
        weekRange: formatWeekRange(selectedWeek.weekStart),
        // Note: Getting base64 from file requires additional handling in RN
        senderName: userInfo.name,
        senderEmail: userInfo.email
      });

      setShowEmailModal(false);
      showToast('Time card email sent successfully!', 'success');
    } catch (error) {
      console.error('Error sending email:', error);
      setEmailError('Failed to send email. Please try again.');
    } finally {
      setSendingEmail(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.mainBg }]}>
        <ActivityIndicator size="large" color={colors.blue || '#3b82f6'} />
        <Text style={[styles.loadingText, { color: colors.subtext }]}>
          Loading time cards...
        </Text>
      </View>
    );
  }

  // Week Detail View
  if (selectedWeek) {
    const dailyBreakdown = getWeekDetails(selectedWeek);
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    return (
      <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          // onScroll={handleScroll}        
          scrollEventThrottle={16}       
        >
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => setSelectedWeek(null)}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <ChevronLeft size={20} color={colors.blue || '#3b82f6'} />
            <Text style={[styles.backText, { color: colors.blue || '#3b82f6' }]}>
              All Time Cards
            </Text>
          </TouchableOpacity>

          {/* Week Header */}
          <View style={styles.weekHeader}>
            <Text style={[styles.weekTitle, { color: colors.text }]}>
              {formatWeekRange(selectedWeek.weekStart)}
            </Text>
            <View style={styles.weekStats}>
              <View style={styles.statItem}>
                <Briefcase size={14} color={colors.subtext} />
                <Text style={[styles.statText, { color: colors.subtext }]}>
                  {selectedWeek.jobsWorked} job{selectedWeek.jobsWorked !== 1 ? 's' : ''}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Clock size={14} color={colors.subtext} />
                <Text style={[styles.statText, { color: colors.subtext }]}>
                  {selectedWeek.sessions.length} session{selectedWeek.sessions.length !== 1 ? 's' : ''}
                </Text>
              </View>
            </View>
          </View>

          {/* Total Hours Card */}
          <View style={[styles.totalCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={[styles.totalLabel, { color: colors.subtext }]}>Total Hours</Text>
            <Text style={[styles.totalValue, { color: colors.green || '#10b981' }]}>
              {formatHours(selectedWeek.totalHours)}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={handleSharePDF}
              disabled={generatingPDF}
              style={[styles.actionButton, { backgroundColor: colors.blue || '#3b82f6' }]}
              activeOpacity={0.7}
            >
              {generatingPDF ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <Share2 size={18} color="white" />
                  <Text style={styles.actionButtonText}>Share PDF</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleOpenEmailModal}
              style={[styles.actionButton, styles.actionButtonOutline, { borderColor: colors.blue || '#3b82f6' }]}
              activeOpacity={0.7}
            >
              <Mail size={18} color={colors.blue || '#3b82f6'} />
              <Text style={[styles.actionButtonText, { color: colors.blue || '#3b82f6' }]}>
                Email
              </Text>
            </TouchableOpacity>
          </View>

          {/* Daily Breakdown */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Daily Breakdown</Text>

          {daysOfWeek.map((day, index) => {
            const dayData = dailyBreakdown[index];
            const hasHours = dayData.totalHours > 0;

            return (
              <View key={day} style={styles.dayContainer}>
                {/* Day Header */}
                <View style={[styles.dayHeader, { backgroundColor: colors.inputBg }]}>
                  <Text style={[styles.dayName, { color: colors.text }]}>{day}</Text>
                  <Text style={[
                    styles.dayHours, 
                    { color: hasHours ? (colors.green || '#10b981') : colors.subtext }
                  ]}>
                    {hasHours ? formatHours(dayData.totalHours) : 'No hours'}
                  </Text>
                </View>

                {/* Sessions */}
                {dayData.sessions.length === 0 ? (
                  <Text style={[styles.noSessions, { color: colors.subtext }]}>
                    No work sessions
                  </Text>
                ) : (
                  dayData.sessions.map((session, sessionIndex) => (
                    <View 
                      key={sessionIndex} 
                      style={[styles.sessionCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}
                    >
                      <View style={styles.sessionHeader}>
                        <Text style={[styles.sessionTitle, { color: colors.text }]}>
                          {session.jobTitle || 'Untitled Job'}
                        </Text>
                        <Text style={[styles.sessionDuration, { color: colors.blue || '#3b82f6' }]}>
                          {formatHours(session.duration)}
                        </Text>
                      </View>
                      <Text style={[styles.sessionTime, { color: colors.subtext }]}>
                        {formatTime(session.startTime)} - {formatTime(session.endTime)}
                        {session.jobClient ? ` • ${session.jobClient}` : ''}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            );
          })}
        </ScrollView>

        {/* Email Modal */}
        <Modal
          visible={showEmailModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowEmailModal(false)}
        >
          <Pressable 
            style={styles.modalOverlay}
            onPress={() => setShowEmailModal(false)}
          >
            <Pressable 
              style={[styles.modalContent, { backgroundColor: colors.cardBg }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>Email Time Card</Text>
                <TouchableOpacity onPress={() => setShowEmailModal(false)}>
                  <X size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.modalLabel, { color: colors.text }]}>Recipient Email</Text>
              <TextInput
                value={emailAddress}
                onChangeText={(text) => {
                  setEmailAddress(text);
                  setEmailError('');
                }}
                placeholder="Enter email address"
                placeholderTextColor={colors.subtext}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[
                  styles.modalInput, 
                  { 
                    backgroundColor: colors.inputBg, 
                    borderColor: emailError ? '#ef4444' : colors.border,
                    color: colors.text
                  }
                ]}
              />

              {emailError ? (
                <Text style={styles.errorText}>{emailError}</Text>
              ) : null}

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  onPress={() => setShowEmailModal(false)}
                  style={[styles.modalButton, { borderColor: colors.border, borderWidth: 1 }]}
                >
                  <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSendEmail}
                  disabled={sendingEmail}
                  style={[styles.modalButton, { backgroundColor: colors.blue || '#3b82f6' }]}
                >
                  {sendingEmail ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text style={[styles.modalButtonText, { color: 'white' }]}>Send Email</Text>
                  )}
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        {/* Toast */}
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
            isDarkMode={isDarkMode}
          />
        )}
      </View>
    );
  }

  // Main Week List View
  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        // onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Header */}
        <View style={styles.header}>
          <Clock size={28} color={colors.blue || '#3b82f6'} />
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Time Cards</Text>
            <Text style={[styles.headerSubtitle, { color: colors.subtext }]}>
              Weekly time tracking history
            </Text>
          </View>
        </View>

        {/* Empty State */}
        {weeklyData.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Clock size={48} color={colors.subtext} style={{ opacity: 0.5 }} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              No time entries yet. Clock in to a job to start tracking your time.
            </Text>
          </View>
        ) : (
          <>
            {/* Summary Card */}
            <View style={[styles.summaryCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Total Weeks</Text>
                <Text style={[styles.summaryValue, { color: colors.text }]}>{weeklyData.length}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.subtext }]}>All-Time Hours</Text>
                <Text style={[styles.summaryValue, { color: colors.green || '#10b981' }]}>
                  {formatHours(weeklyData.reduce((sum, week) => sum + week.totalHours, 0))}
                </Text>
              </View>
            </View>

            {/* Week Cards */}
            {weeklyData.map((week) => (
              <TouchableOpacity
                key={week.weekKey}
                onPress={() => setSelectedWeek(week)}
                style={[styles.weekCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}
                activeOpacity={0.7}
              >
                <View style={styles.weekCardContent}>
                  <View style={styles.weekCardInfo}>
                    <Text style={[styles.weekCardTitle, { color: colors.text }]}>
                      {formatWeekRange(week.weekStart)}
                    </Text>
                    <View style={styles.weekCardStats}>
                      <View style={styles.statItem}>
                        <Briefcase size={14} color={colors.subtext} />
                        <Text style={[styles.statText, { color: colors.subtext }]}>
                          {week.jobsWorked} job{week.jobsWorked !== 1 ? 's' : ''}
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Clock size={14} color={colors.subtext} />
                        <Text style={[styles.statText, { color: colors.subtext }]}>
                          {week.sessions.length} session{week.sessions.length !== 1 ? 's' : ''}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.weekCardRight}>
                    <Text style={[styles.weekCardHours, { color: colors.green || '#10b981' }]}>
                      {formatHours(week.totalHours)}
                    </Text>
                    <ChevronRight size={20} color={colors.subtext} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          isDarkMode={isDarkMode}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
    borderWidth: 1,
    borderRadius: 12,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 15,
    textAlign: 'center',
  },
  summaryCard: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  weekCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  weekCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weekCardInfo: {
    flex: 1,
  },
  weekCardTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  weekCardStats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13,
  },
  weekCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  weekCardHours: {
    fontSize: 18,
    fontWeight: '700',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },
  weekHeader: {
    marginBottom: 16,
  },
  weekTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  weekStats: {
    flexDirection: 'row',
    gap: 16,
  },
  totalCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: '700',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
  },
  actionButtonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  dayContainer: {
    marginBottom: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
  },
  dayName: {
    fontSize: 14,
    fontWeight: '600',
  },
  dayHours: {
    fontSize: 14,
    fontWeight: '600',
  },
  noSessions: {
    fontSize: 12,
    marginTop: 8,
    marginLeft: 12,
  },
  sessionCard: {
    marginTop: 8,
    marginLeft: 8,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  sessionDuration: {
    fontSize: 14,
    fontWeight: '600',
  },
  sessionTime: {
    fontSize: 12,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 12,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    marginBottom: 8,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginBottom: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});