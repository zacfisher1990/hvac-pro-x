// app/(tabs)/invitations.jsx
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
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  getDoc,
  doc, 
  updateDoc, 
  serverTimestamp,
  arrayUnion
} from 'firebase/firestore';
import { db, auth } from '../../firebase/firebase';

/**
 * Invitations Screen (Inside Tabs)
 */

// Service functions inline
const getMyPendingInvitations = async () => {
  const user = auth.currentUser;
  if (!user) {
    console.log('📧 No user logged in, returning empty array');
    return [];
  }

  const userEmail = user.email.toLowerCase();
  console.log('📧 Loading invitations for:', userEmail);

  try {
    const invitationsRef = collection(db, 'jobInvitations');
    const q = query(
      invitationsRef,
      where('invitedEmail', '==', userEmail),  // FIXED: was 'inviteeEmail'
      where('status', '==', 'pending')
    );

    const snapshot = await getDocs(q);
    console.log('📧 Found invitations:', snapshot.size);
    
    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data()
    }));
  } catch (error) {
    console.error('📧 Error loading invitations:', error);
    return [];
  }
};

const acceptJobInvitation = async (invitationId) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Must be logged in');

  const invitationRef = doc(db, 'jobInvitations', invitationId);
  const invitationSnap = await getDoc(invitationRef);

  if (!invitationSnap.exists()) {
    throw new Error('Invitation not found');
  }

  const invitation = invitationSnap.data();

  // FIXED: was inviteeEmail
  if (invitation.invitedEmail.toLowerCase() !== user.email.toLowerCase()) {
    throw new Error('This invitation is not for you');
  }

  await updateDoc(invitationRef, {
    status: 'accepted',
    acceptedAt: serverTimestamp(),
    acceptedByUid: user.uid
  });

  // FIXED: Use correct job path with user subcollection
  const jobRef = doc(db, 'users', invitation.jobOwnerId, 'jobs', invitation.jobId);
  const jobSnap = await getDoc(jobRef);

  if (jobSnap.exists()) {
    const job = jobSnap.data();
    const updatedTechnicians = (job.invitedTechnicians || []).map(inv => {
      if (inv.email.toLowerCase() === user.email.toLowerCase()) {
        return {
          ...inv,
          status: 'accepted',
          acceptedAt: new Date().toISOString(),
          acceptedByUid: user.uid
        };
      }
      return inv;
    });

    await updateDoc(jobRef, {
      invitedTechnicians: updatedTechnicians,
      sharedWith: arrayUnion(user.uid)
    });
  }

  return {
    jobId: invitation.jobId,
    jobTitle: invitation.jobTitle
  };
};

const rejectJobInvitation = async (invitationId) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Must be logged in');

  const invitationRef = doc(db, 'jobInvitations', invitationId);
  const invitationSnap = await getDoc(invitationRef);

  if (!invitationSnap.exists()) {
    throw new Error('Invitation not found');
  }

  const invitation = invitationSnap.data();

  // FIXED: was inviteeEmail
  if (invitation.invitedEmail.toLowerCase() !== user.email.toLowerCase()) {
    throw new Error('This invitation is not for you');
  }

  await updateDoc(invitationRef, {
    status: 'rejected',
    rejectedAt: serverTimestamp()
  });

  // FIXED: Use correct job path with user subcollection
  const jobRef = doc(db, 'users', invitation.jobOwnerId, 'jobs', invitation.jobId);
  const jobSnap = await getDoc(jobRef);

  if (jobSnap.exists()) {
    const job = jobSnap.data();
    const updatedTechnicians = (job.invitedTechnicians || []).map(inv => {
      if (inv.email.toLowerCase() === user.email.toLowerCase()) {
        return {
          ...inv,
          status: 'rejected',
          rejectedAt: new Date().toISOString()
        };
      }
      return inv;
    });

    await updateDoc(jobRef, {
      invitedTechnicians: updatedTechnicians
    });
  }
};

export default function InvitationsScreen() {
  const { isDarkMode } = useApp();
  const colors = getColors(isDarkMode);
  
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState(null);

  const loadInvitations = async () => {
    try {
      setLoading(true);
      setError(null);
      const pendingInvitations = await getMyPendingInvitations();
      setInvitations(pendingInvitations);
    } catch (err) {
      console.error('Error loading invitations:', err);
      setError('Failed to load invitations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvitations();
  }, []);

  const handleAccept = async (invitation) => {
    try {
      setProcessingId(invitation.id);
      setError(null);
      
      await acceptJobInvitation(invitation.id);
      setInvitations(prev => prev.filter(inv => inv.id !== invitation.id));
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

  if (loading) {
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
}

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