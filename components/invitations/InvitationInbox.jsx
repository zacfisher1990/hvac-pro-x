// components/invitations/InvitationInbox.jsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView,
  ActivityIndicator,
  StyleSheet 
} from 'react-native';
import { Mail, Check, X, MapPin, Calendar, User, Clock, RefreshCw } from 'lucide-react-native';
import { auth } from '../../firebase/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  getMyPendingInvitations, 
  acceptJobInvitation, 
  rejectJobInvitation 
} from './invitationService';

const InvitationInbox = ({ 
  isDarkMode, 
  colors,
  onInvitationAccepted,
  onRefresh
}) => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Wait for auth to be ready
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('📧 Auth state changed:', user?.email || 'no user');
      setAuthReady(true);
      if (user) {
        loadInvitations();
      } else {
        setLoading(false);
        setInvitations([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const loadInvitations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const user = auth.currentUser;
      console.log('📧 Loading invitations, current user:', user?.email);
      
      if (!user) {
        console.log('📧 No user, skipping load');
        setInvitations([]);
        return;
      }

      const pendingInvitations = await getMyPendingInvitations();
      console.log('📧 Loaded invitations:', pendingInvitations.length);
      setInvitations(pendingInvitations);
    } catch (err) {
      console.error('📧 Error loading invitations:', err);
      setError('Failed to load invitations');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (invitation) => {
    try {
      setProcessingId(invitation.id);
      setError(null);
      
      const result = await acceptJobInvitation(invitation.id);
      
      // Remove from list
      setInvitations(prev => prev.filter(inv => inv.id !== invitation.id));
      
      // Notify parent
      if (onInvitationAccepted) {
        onInvitationAccepted(result);
      }
      
      if (onRefresh) {
        onRefresh();
      }
    } catch (err) {
      console.error('Error accepting invitation:', err);
      setError(err.message || 'Failed to accept invitation');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (invitation) => {
    try {
      setProcessingId(invitation.id);
      setError(null);
      
      await rejectJobInvitation(invitation.id);
      
      // Remove from list
      setInvitations(prev => prev.filter(inv => inv.id !== invitation.id));
    } catch (err) {
      console.error('Error rejecting invitation:', err);
      setError(err.message || 'Failed to decline invitation');
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatJobDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading || !authReady) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.mainBg }]}>
        <ActivityIndicator size="large" color={colors.blue || '#3b82f6'} />
        <Text style={[styles.loadingText, { color: colors.subtext }]}>
          Loading invitations...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.mainBg }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Mail size={20} color={colors.text} />
          <Text style={[styles.title, { color: colors.text }]}>Job Invitations</Text>
          {invitations.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{invitations.length}</Text>
            </View>
          )}
        </View>
        
        <TouchableOpacity
          onPress={loadInvitations}
          style={[styles.refreshButton, { borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <RefreshCw size={16} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Empty State */}
      {invitations.length === 0 ? (
        <View style={[styles.emptyState, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Mail size={48} color={colors.subtext} style={{ opacity: 0.5 }} />
          <Text style={[styles.emptyText, { color: colors.subtext }]}>
            No pending job invitations
          </Text>
        </View>
      ) : (
        /* Invitations List */
        <View style={styles.listContainer}>
          {invitations.map((invitation) => (
            <View
              key={invitation.id}
              style={[
                styles.card,
                { 
                  backgroundColor: colors.cardBg, 
                  borderColor: colors.border,
                  opacity: processingId === invitation.id ? 0.7 : 1
                }
              ]}
            >
              {/* Job Title */}
              <Text style={[styles.jobTitle, { color: colors.text }]}>
                {invitation.jobTitle}
              </Text>

              {/* Job Details */}
              <View style={styles.detailsContainer}>
                <View style={styles.detailRow}>
                  <User size={14} color={colors.subtext} />
                  <Text style={[styles.detailText, { color: colors.subtext }]}>
                    {invitation.jobClient}
                  </Text>
                </View>

                {invitation.jobLocation ? (
                  <View style={styles.detailRow}>
                    <MapPin size={14} color={colors.subtext} />
                    <Text style={[styles.detailText, { color: colors.subtext }]}>
                      {invitation.jobLocation}
                    </Text>
                  </View>
                ) : null}

                {invitation.jobDate ? (
                  <View style={styles.detailRow}>
                    <Calendar size={14} color={colors.subtext} />
                    <Text style={[styles.detailText, { color: colors.subtext }]}>
                      {formatJobDate(invitation.jobDate)}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.detailRow}>
                  <Clock size={14} color={colors.subtext} />
                  <Text style={[styles.detailText, { color: colors.subtext }]}>
                    Invited {formatDate(invitation.createdAt)}
                  </Text>
                </View>
              </View>

              {/* Invited By */}
              <View style={[styles.fromContainer, { backgroundColor: colors.bg }]}>
                <Text style={[styles.fromLabel, { color: colors.subtext }]}>From: </Text>
                <Text style={[styles.fromEmail, { color: colors.text }]}>
                  {invitation.jobOwnerEmail}
                </Text>
              </View>

              {/* Permission Notice */}
              <View style={styles.noticeContainer}>
                <Text style={styles.noticeText}>
                  ⚡ You'll be able to clock in/out and view job details, but won't have access to costs, estimates, or invoices.
                </Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  onPress={() => handleAccept(invitation)}
                  disabled={processingId === invitation.id}
                  style={[
                    styles.acceptButton,
                    { opacity: processingId === invitation.id ? 0.7 : 1 }
                  ]}
                  activeOpacity={0.7}
                >
                  {processingId === invitation.id ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <>
                      <Check size={16} color="white" />
                      <Text style={styles.acceptButtonText}>Accept</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleReject(invitation)}
                  disabled={processingId === invitation.id}
                  style={[
                    styles.declineButton,
                    { opacity: processingId === invitation.id ? 0.7 : 1 }
                  ]}
                  activeOpacity={0.7}
                >
                  <X size={16} color="#ef4444" />
                  <Text style={styles.declineButtonText}>Decline</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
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
    padding: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: '#ef4444',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  refreshButton: {
    padding: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
  errorContainer: {
    padding: 12,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#991b1b',
    fontSize: 14,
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
  },
  listContainer: {
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  detailsContainer: {
    gap: 6,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
  },
  fromContainer: {
    flexDirection: 'row',
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
  },
  fromLabel: {
    fontSize: 13,
  },
  fromEmail: {
    fontSize: 13,
    fontWeight: '500',
  },
  noticeContainer: {
    padding: 8,
    backgroundColor: '#fef3c7',
    borderRadius: 6,
    marginBottom: 12,
  },
  noticeText: {
    fontSize: 12,
    color: '#92400e',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#10b981',
    borderRadius: 8,
  },
  acceptButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  declineButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 8,
  },
  declineButtonText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default InvitationInbox;