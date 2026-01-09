import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated,
  Modal,
  Pressable,
  Alert
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { 
  MapPin, 
  Calendar, 
  Edit, 
  FileText, 
  Receipt, 
  DollarSign, 
  ChevronDown, 
  ChevronUp, 
  Play, 
  Square, 
  Camera, 
  Users, 
  Share2, 
  Clock,
  Trash2
} from 'lucide-react-native';
import PhotoGallery from './PhotoGallery';

// Compact Action Button Component
const ActionButton = ({ 
  onPress, 
  icon: Icon, 
  label, 
  color, 
  disabled = false,
  iconSize = 16  // Reduced from 20
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scaleAnim]);

  return (
    <TouchableOpacity
      onPress={disabled ? undefined : onPress}
      onPressIn={disabled ? undefined : handlePressIn}
      onPressOut={disabled ? undefined : handlePressOut}
      disabled={disabled}
      activeOpacity={1}
      style={styles.actionButtonTouchable}
    >
      <Animated.View 
        style={[
          styles.actionButtonContent,
          { transform: [{ scale: scaleAnim }] }
        ]}
      >
        <View style={styles.iconContainer}>
          <Icon size={iconSize} color={color} />
        </View>
        <Text style={[styles.actionButtonLabel, { color }]}>
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const JobCard = ({ 
  job, 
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
  isDarkMode,
  colors,
  estimates = [],
  onShowToast
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [laborHours, setLaborHours] = useState({
    totalHours: 0,
    myHours: 0,
    teamHours: 0,
    breakdown: []
  });
  
  // Spinning animation for loading state
  const spinValue = useRef(new Animated.Value(0)).current;
  
  // Check if this is an optimistic (loading) job
  const isOptimistic = job._isOptimistic === true;
  const photosUploading = job._photosUploading || 0;
  
  // Check if this is a shared job
  const isSharedJob = job.isSharedJob === true;
  const permissions = job.permissions || {};
  
  const StatusIcon = statusConfig[job.status]?.icon;
  const jobTitle = job.title || job.name;
  
  // Get linked estimates (not for shared jobs)
  const linkedEstimates = !isSharedJob 
    ? estimates.filter(est => job.estimateIds && job.estimateIds.includes(est.id))
    : [];
  const linkedEstimate = linkedEstimates.length > 0 ? linkedEstimates[0] : null;

  // Check if job has photos
  const hasPhotos = job.photos && job.photos.length > 0;

  // Check if job has team members
  const hasTeamMembers = job.invitedTechnicians && job.invitedTechnicians.length > 0;
  const acceptedTeamMembers = hasTeamMembers 
    ? job.invitedTechnicians.filter(inv => inv.status === 'accepted')
    : [];

  // Start spin animation for loading
  useEffect(() => {
    if (isOptimistic) {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [isOptimistic]);

  // Update timer every second when clocked in
  useEffect(() => {
    if (job.clockedIn) {
      const interval = setInterval(() => {
        setCurrentTime(Date.now());
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [job.clockedIn]);

  // Calculate labor hours
  useEffect(() => {
    const myHours = calculateTotalHours();
    setLaborHours({
      totalHours: myHours,
      myHours: myHours,
      teamHours: 0,
      breakdown: []
    });
  }, [job.id, job.isSharedJob, job.workSessions, job.invitedTechnicians]);

  // Calculate total hours from all work sessions
  const calculateTotalHours = () => {
    if (!job.workSessions || job.workSessions.length === 0) return 0;
    
    let totalMs = 0;
    job.workSessions.forEach(session => {
      if (session.startTime && session.endTime) {
        totalMs += new Date(session.endTime) - new Date(session.startTime);
      }
    });
    
    return totalMs / (1000 * 60 * 60);
  };

  // Calculate current session duration
  const getCurrentSessionDuration = () => {
    if (!job.clockedIn || !job.currentSessionStart) return 0;
    return (currentTime - new Date(job.currentSessionStart)) / 1000;
  };

  // Format duration for display (HH:MM format)
  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  // Format time for toast message
  const formatTimeForToast = () => {
    return new Date().toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const handleClockInOut = () => {
    if (onClockInOut) {
      const jobName = job.title || job.name;
      const isClockingIn = !job.clockedIn;
      
      onClockInOut(job.id, isClockingIn);
      
      if (onShowToast) {
        if (isClockingIn) {
          onShowToast(`Clocked into ${jobName} at ${formatTimeForToast()}`, 'clock-in');
        } else {
          const sessionDuration = formatDuration(getCurrentSessionDuration());
          onShowToast(`Clocked out of ${jobName} - Session: ${sessionDuration}`, 'clock-out');
        }
      }
    }
  };

  // Pass the job - parent will find linked estimates
  const handleEstimateClick = () => {
    if (isSharedJob) return;
    
    if (linkedEstimates.length > 0 && onViewEstimate) {
      onViewEstimate(job);
    }
  };

  // Handle invoice click with error handling
  const handleInvoiceClick = () => {
    if (isSharedJob) return;
    
    if (onViewInvoice) {
      try {
        onViewInvoice(job);
      } catch (error) {
        console.error('Error viewing invoice:', error);
        if (onShowToast) {
          onShowToast('Failed to load invoice', 'error');
        }
      }
    }
  };

  // Handle removing a shared job from the list
  const handleRemoveSharedJob = () => {
    const jobName = job.title || job.name;
    
    Alert.alert(
      'Remove Job from List',
      `Remove "${jobName}" from your job list? This won't affect the job owner's data.`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            if (onHideSharedJob) {
              onHideSharedJob(job.id);
              if (onShowToast) {
                onShowToast(`Removed "${jobName}" from your list`, 'success');
              }
            }
          }
        }
      ]
    );
  };

  const totalHours = calculateTotalHours();
  const currentSessionSeconds = getCurrentSessionDuration();

  // Determine button permissions
  const canViewEstimate = !isSharedJob && linkedEstimates.length > 0;
  const canViewInvoice = !isSharedJob && (
    job.invoiceId || 
    job.estimateIds?.length > 0 || 
    (job.estimatedCost && parseFloat(job.estimatedCost) > 0)
  );
  const canEditJob = !isSharedJob || permissions.canEditJob;
  const canClockInOut = !isSharedJob || permissions.canClockInOut !== false;

  // Spin interpolation
  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[
      styles.container,
      { 
        backgroundColor: colors.cardBg,
        borderColor: isSharedJob ? '#3b82f6' : colors.border,
        opacity: isOptimistic ? 0.7 : 1
      }
    ]}>
      {/* Shared Job Badge */}
      {isSharedJob && (
        <View style={styles.sharedBadge}>
          <Share2 size={10} color="#ffffff" />
          <Text style={styles.sharedBadgeText}>SHARED JOB</Text>
        </View>
      )}

      {/* Loading overlay for optimistic jobs */}
      {isOptimistic && (
        <View style={[styles.loadingOverlay, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Animated.View style={[styles.spinner, { transform: [{ rotate: spin }], borderColor: colors.text }]} />
          <Text style={[styles.loadingText, { color: colors.subtext }]}>
            {photosUploading > 0 
              ? `Uploading ${photosUploading} photo${photosUploading > 1 ? 's' : ''}...`
              : 'Saving...'}
          </Text>
        </View>
      )}

      {/* Card Header */}
      <TouchableOpacity 
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
        style={styles.cardHeader}
      >
        <View style={styles.titleSection}>
          <View style={styles.titleRow}>
            <Text style={[styles.jobTitle, { color: colors.text }]} numberOfLines={1}>
              {jobTitle}
            </Text>
            {hasPhotos && (
              <Camera size={12} color={colors.subtext} style={{ opacity: 0.7 }} />
            )}
            {hasTeamMembers && !isSharedJob && (
              <View style={styles.teamIndicator}>
                <Users size={12} color="#3b82f6" />
                <Text style={styles.teamCount}>{acceptedTeamMembers.length}</Text>
              </View>
            )}
            {isExpanded ? (
              <ChevronUp size={16} color={colors.text} />
            ) : (
              <ChevronDown size={16} color={colors.text} />
            )}
          </View>
          <Text style={[styles.clientName, { color: colors.subtext }]} numberOfLines={1}>
            {job.client}
          </Text>
          {/* Job Owner for shared jobs - always visible */}
          {isSharedJob && job.jobOwnerEmail && (
            <Text style={styles.jobOwnerText} numberOfLines={1}>
              Job Owner: {job.jobOwnerEmail}
            </Text>
          )}
        </View>

        {/* Status Badge with Timer */}
        <View style={styles.statusSection}>
          <TouchableOpacity
            onPress={() => {
              if (!isSharedJob) {
                setStatusDropdownOpen(statusDropdownOpen === job.id ? null : job.id);
              }
            }}
            activeOpacity={isSharedJob ? 1 : 0.7}
            style={[
              styles.statusBadge,
              { backgroundColor: `${statusConfig[job.status]?.color || '#6b7280'}20` }
            ]}
          >
            {StatusIcon && <StatusIcon size={10} color={statusConfig[job.status]?.color || '#6b7280'} />}
            <Text style={[styles.statusText, { color: statusConfig[job.status]?.color || '#6b7280' }]}>
              {statusConfig[job.status]?.label || job.status}
            </Text>
          </TouchableOpacity>

          {/* Timer Display */}
          {(job.clockedIn || totalHours > 0) && (
            <View style={styles.timerDisplay}>
              {job.clockedIn && (
                <Text style={styles.activeTimer}>
                  {formatDuration(currentSessionSeconds)}
                </Text>
              )}
              {totalHours > 0 && (
                <Text style={[styles.totalHours, { color: colors.subtext }]}>
                  Total: {totalHours.toFixed(1)}h
                </Text>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Status Dropdown */}
      {statusDropdownOpen === job.id && !isSharedJob && (
        <Modal
          transparent
          animationType="fade"
          onRequestClose={() => setStatusDropdownOpen(null)}
        >
          <Pressable 
            style={styles.modalOverlay}
            onPress={() => setStatusDropdownOpen(null)}
          >
            <View style={[styles.statusDropdown, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
              {Object.entries(statusConfig).map(([key, config]) => {
                const StatusOptionIcon = config.icon;
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => onUpdateStatus(job.id, key)}
                    style={styles.statusOption}
                    activeOpacity={0.7}
                  >
                    <StatusOptionIcon size={14} color={config.color} />
                    <Text style={[styles.statusOptionText, { color: colors.text }]}>
                      {config.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Modal>
      )}

      {/* Location and Date Row - Combined on one line */}
      <View style={styles.locationDateRow}>
        {job.location && (
          <View style={styles.locationItem}>
            <MapPin size={12} color={colors.subtext} />
            <Text style={[styles.locationText, { color: colors.text }]} numberOfLines={1}>
              {job.location}
            </Text>
          </View>
        )}
        {job.date && (
          <View style={styles.dateItem}>
            <Calendar size={12} color={colors.subtext} />
            <Text style={[styles.dateText, { color: colors.text }]}>
              {new Date(job.date).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: 'numeric'
              })}
            </Text>
          </View>
        )}
      </View>

      {/* Expanded Section */}
      {isExpanded && (
        <View style={[styles.expandedSection, { borderTopColor: colors.border }]}>
          {/* Cost Display */}
          {job.estimatedCost && (
            <View style={styles.costRow}>
              <DollarSign size={12} color={colors.subtext} />
              <Text style={[styles.costText, { color: colors.text }]}>
                Estimated: ${parseFloat(job.estimatedCost).toLocaleString()}
              </Text>
            </View>
          )}

          {/* Team Section */}
          {hasTeamMembers && !isSharedJob && (
            <View style={[styles.teamSection, { backgroundColor: isDarkMode ? '#1e3a5f' : '#eff6ff' }]}>
              <View style={styles.teamHeader}>
                <Users size={12} color="#3b82f6" />
                <Text style={[styles.teamTitle, { color: '#3b82f6' }]}>Team Members</Text>
              </View>
              {job.invitedTechnicians.map((member, index) => (
                <View key={index} style={styles.teamMemberRow}>
                  <Text style={[styles.memberEmail, { color: colors.text }]}>{member.email}</Text>
                  <Text style={[
                    styles.memberStatus, 
                    { color: member.status === 'accepted' ? '#10b981' : '#f59e0b' }
                  ]}>
                    {member.status}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Labor Hours Section */}
          {(totalHours > 0 || job.clockedIn) && (
            <View style={[styles.laborSection, { 
              backgroundColor: isDarkMode ? '#1f2937' : '#f9fafb',
              borderColor: colors.border 
            }]}>
              <View style={styles.laborHeader}>
                <Clock size={12} color={colors.text} />
                <Text style={[styles.laborTitle, { color: colors.text }]}>Labor Hours</Text>
              </View>
              
              <View style={[styles.laborTotal, { backgroundColor: isDarkMode ? '#374151' : '#e5e7eb' }]}>
                <Text style={[styles.laborTotalLabel, { color: colors.text }]}>Total Hours</Text>
                <Text style={[styles.laborTotalValue, { color: colors.text }]}>
                  {totalHours.toFixed(2)}h
                </Text>
              </View>

              {job.clockedIn && (
                <View style={styles.laborBreakdownRow}>
                  <Text style={[styles.laborMemberName, { color: colors.subtext }]}>Current Session</Text>
                  <Text style={[styles.laborMemberHours, { color: '#dc2626' }]}>
                    {formatDuration(currentSessionSeconds)}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Shared Job Info */}
          {isSharedJob && (
            <View style={styles.sharedJobInfo}>
              <Text style={styles.sharedJobInfoText}>
                <Text style={styles.sharedJobInfoLabel}>Shared by: </Text>
                {job.jobOwnerEmail}
              </Text>
              {permissions.canClockInOut && (
                <Text style={styles.sharedJobInfoText}>
                  <Text style={styles.sharedJobInfoLabel}>Permissions: </Text>
                  Clock In/Out enabled
                </Text>
              )}
            </View>
          )}

          {/* Notes */}
          {job.notes && (
            <View style={[styles.notesSection, { backgroundColor: isDarkMode ? '#1f2937' : '#f9fafb' }]}>
              <Text style={[styles.notesText, { color: colors.text }]}>
                {job.notes}
              </Text>
            </View>
          )}

          {/* Photo Gallery - now uses callback for fullscreen */}
          {hasPhotos && (
            <PhotoGallery 
              photos={job.photos} 
              isDarkMode={isDarkMode}
              colors={colors}
              onOpenFullscreen={onOpenPhotoFullscreen}
            />
          )}
        </View>
      )}

      {/* Action Bar - Compact design */}
      <View style={[styles.actionBar, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6', borderColor: colors.border }]}>
        {/* Clock In/Out Button */}
        {canClockInOut && (
          <View style={[styles.buttonWrapper, styles.buttonWrapperBorder, { borderRightColor: colors.border }]}>
            <ActionButton
              onPress={handleClockInOut}
              icon={job.clockedIn ? Square : Play}
              label={job.clockedIn ? 'Clock Out' : 'Clock In'}
              color={job.clockedIn ? '#dc2626' : '#059669'}
            />
          </View>
        )}

        {/* Shared job remove button */}
        {isSharedJob && (
          <View style={styles.buttonWrapper}>
            <ActionButton
              onPress={handleRemoveSharedJob}
              icon={Trash2}
              label="Remove"
              color="#ef4444"
            />
          </View>
        )}

        {/* Own Job Actions */}
        {!isSharedJob && (
          <>
            {/* Edit */}
            <View style={[styles.buttonWrapper, styles.buttonWrapperBorder, { borderRightColor: colors.border }]}>
              <ActionButton
                onPress={() => onViewJob(job)}
                icon={Edit}
                label="Edit"
                color={colors.text}
              />
            </View>

            {/* Estimate */}
            <View style={[styles.buttonWrapper, styles.buttonWrapperBorder, { borderRightColor: colors.border, opacity: canViewEstimate ? 1 : 0.4 }]}>
              <ActionButton
                onPress={handleEstimateClick}
                icon={FileText}
                label="Estimate"
                color={canViewEstimate ? colors.text : colors.subtext}
                disabled={!canViewEstimate}
              />
            </View>

            {/* Invoice */}
            <View style={[styles.buttonWrapper, { opacity: canViewInvoice ? 1 : 0.4 }]}>
              <ActionButton
                onPress={handleInvoiceClick}
                icon={Receipt}
                label="Invoice"
                color={canViewInvoice ? colors.text : colors.subtext}
                disabled={!canViewInvoice}
              />
            </View>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,          // Reduced from 16
    marginBottom: 10,     // Reduced from 12
    position: 'relative',
  },
  sharedBadge: {
    position: 'absolute',
    top: -8,
    left: 12,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  sharedBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '600',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    zIndex: 10,
  },
  spinner: {
    width: 12,
    height: 12,
    borderWidth: 2,
    borderRadius: 6,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  loadingText: {
    fontSize: 11,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleSection: {
    flex: 1,
    marginRight: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,      // Reduced from 4
  },
  jobTitle: {
    fontSize: 15,         // Reduced from 16
    fontWeight: '600',
    flexShrink: 1,
  },
  teamIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  teamCount: {
    color: '#3b82f6',
    fontSize: 11,
  },
  clientName: {
    fontSize: 13,         // Reduced from 14
  },
  jobOwnerText: {
    fontSize: 11,
    color: '#3b82f6',
    marginTop: 1,
  },
  statusSection: {
    alignItems: 'flex-end',
    gap: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,         // Reduced from 11
    fontWeight: '600',
  },
  timerDisplay: {
    alignItems: 'flex-end',
  },
  activeTimer: {
    fontSize: 13,
    fontWeight: '700',
    color: '#dc2626',
    fontVariant: ['tabular-nums'],
  },
  totalHours: {
    fontSize: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusDropdown: {
    borderWidth: 1,
    borderRadius: 8,
    minWidth: 130,
    overflow: 'hidden',
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  locationDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,         // Reduced from 8
    gap: 12,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,               // Reduced from 8
    flex: 1,
  },
  locationText: {
    fontSize: 12,         // Reduced from 14
    flexShrink: 1,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,               // Reduced from 8
  },
  dateText: {
    fontSize: 12,         // Reduced from 14
  },
  expandedSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  costText: {
    fontSize: 13,
  },
  teamSection: {
    marginBottom: 10,
    padding: 8,
    borderRadius: 6,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  teamTitle: {
    fontSize: 11,
    fontWeight: '600',
  },
  teamMemberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  memberEmail: {
    fontSize: 11,
  },
  memberStatus: {
    fontSize: 11,
    fontWeight: '500',
  },
  laborSection: {
    marginBottom: 10,
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  laborHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  laborTitle: {
    fontSize: 11,
    fontWeight: '600',
  },
  laborTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 6,
    borderRadius: 4,
    marginBottom: 6,
  },
  laborTotalLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  laborTotalValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  laborBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
    paddingHorizontal: 6,
  },
  laborMemberName: {
    fontSize: 10,
  },
  laborMemberHours: {
    fontSize: 10,
    fontWeight: '500',
  },
  sharedJobInfo: {
    marginBottom: 10,
    padding: 8,
    backgroundColor: '#eff6ff',
    borderRadius: 6,
  },
  sharedJobInfoText: {
    fontSize: 11,
    color: '#1e40af',
  },
  sharedJobInfoLabel: {
    fontWeight: '600',
  },
  notesSection: {
    marginBottom: 10,
    padding: 10,
    borderRadius: 6,
  },
  notesText: {
    fontSize: 13,
    lineHeight: 19,
  },
  // Action bar - compact design
  actionBar: {
    flexDirection: 'row',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    marginTop: 8,         // Reduced from 12
  },
  buttonWrapper: {
    flex: 1,
  },
  buttonWrapperBorder: {
    borderRightWidth: 1,
  },
  // Compact ActionButton styles
  actionButtonTouchable: {
    paddingVertical: 6,   // Reduced from 12 - this is the big change!
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: 2,      // Reduced from 4
  },
  actionButtonLabel: {
    fontSize: 10,         // Reduced from 11
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default JobCard;