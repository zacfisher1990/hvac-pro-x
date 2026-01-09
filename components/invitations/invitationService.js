// components/invitations/invitationService.js
import { 
  collection, 
  collectionGroup,
  query, 
  where, 
  getDocs, 
  getDoc,
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../../firebase/firebase';

/**
 * Get count of pending invitations for the current user
 * Used by Header to show badge
 */
export const getPendingInvitationCount = async () => {
  const user = auth.currentUser;
  if (!user) return 0;

  try {
    const invitationsRef = collection(db, 'jobInvitations');
    const q = query(
      invitationsRef,
      where('invitedEmail', '==', user.email.toLowerCase()),
      where('status', '==', 'pending')
    );

    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (error) {
    console.error('Error getting invitation count:', error);
    return 0;
  }
};

/**
 * Get all pending invitations for the current user
 */
export const getMyPendingInvitations = async () => {
  const user = auth.currentUser;
  if (!user) {
    console.log('📧 No user logged in, returning empty invitations');
    return []; // Return empty array instead of throwing
  }

  // Use lowercase email to match how we store invitedEmail
  const userEmail = user.email.toLowerCase();
  
  console.log('📧 Loading invitations for:', userEmail);

  try {
    const invitationsRef = collection(db, 'jobInvitations');
    const q = query(
      invitationsRef,
      where('invitedEmail', '==', userEmail),
      where('status', '==', 'pending')
    );

    const snapshot = await getDocs(q);
    
    console.log('📧 Found invitations:', snapshot.size);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('📧 Error loading invitations:', error);
    return []; // Return empty on error rather than crashing
  }
};

/**
 * Get all jobs shared with the current user (jobs they've been invited to and accepted)
 * Uses collection group query to find jobs across all users
 */
export const getSharedJobs = async () => {
  const user = auth.currentUser;
  if (!user) {
    console.log('📧 No user logged in, returning empty shared jobs');
    return [];
  }

  console.log('📧 Loading shared jobs for UID:', user.uid);

  try {
    // Use collection group query to search across all users' jobs subcollections
    const jobsQuery = query(
      collectionGroup(db, 'jobs'),
      where('sharedWith', 'array-contains', user.uid)
    );

    const snapshot = await getDocs(jobsQuery);
    
    console.log('📧 Found shared jobs:', snapshot.size);

    return snapshot.docs.map(docSnap => {
      // Extract the job owner's UID from the document path
      // Path: users/{ownerId}/jobs/{jobId}
      const pathSegments = docSnap.ref.path.split('/');
      const jobOwnerId = pathSegments[1]; // 'users' is at 0, ownerId is at 1

      return {
        id: docSnap.id,
        ...docSnap.data(),
        isSharedJob: true,
        jobOwnerId: jobOwnerId
      };
    });
  } catch (error) {
    console.error('📧 Error loading shared jobs:', error);
    // This might fail if collection group index doesn't exist
    if (error.code === 'failed-precondition') {
      console.error('📧 You need to create a Firestore index for this query.');
      console.error('📧 Check the Firebase console for the index creation link.');
    }
    return [];
  }
};

/**
 * Accept a job invitation
 */
export const acceptJobInvitation = async (invitationId) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Must be logged in');

  // Get the invitation
  const invitationRef = doc(db, 'jobInvitations', invitationId);
  const invitationSnap = await getDoc(invitationRef);

  if (!invitationSnap.exists()) {
    throw new Error('Invitation not found');
  }

  const invitation = invitationSnap.data();

  // Verify this invitation is for the current user
  if (invitation.invitedEmail.toLowerCase() !== user.email.toLowerCase()) {
    throw new Error('This invitation is not for you');
  }

  // Update invitation status
  await updateDoc(invitationRef, {
    status: 'accepted',
    acceptedAt: serverTimestamp(),
    acceptedByUid: user.uid
  });

  // Update the job to mark this technician as accepted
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
      // Add to sharedWith array for easy querying
      sharedWith: arrayUnion(user.uid)
    });
  }

  return {
    jobId: invitation.jobId,
    jobOwnerId: invitation.jobOwnerId,
    jobTitle: invitation.jobTitle
  };
};

/**
 * Reject a job invitation
 */
export const rejectJobInvitation = async (invitationId) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Must be logged in');

  // Get the invitation
  const invitationRef = doc(db, 'jobInvitations', invitationId);
  const invitationSnap = await getDoc(invitationRef);

  if (!invitationSnap.exists()) {
    throw new Error('Invitation not found');
  }

  const invitation = invitationSnap.data();

  // Verify this invitation is for the current user
  if (invitation.invitedEmail.toLowerCase() !== user.email.toLowerCase()) {
    throw new Error('This invitation is not for you');
  }

  // Update invitation status
  await updateDoc(invitationRef, {
    status: 'rejected',
    rejectedAt: serverTimestamp()
  });

  // Update the job to mark this technician as rejected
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

/**
 * Create a new job invitation (internal function)
 */
export const createJobInvitation = async (jobId, jobData, invitedEmail) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Must be logged in');

  const invitationData = {
    jobId,
    jobTitle: jobData.title || jobData.jobTitle || '',
    jobClient: jobData.client || jobData.clientName || '',
    jobLocation: jobData.location || '',
    jobDate: jobData.date || jobData.startDate || '',
    jobOwnerId: user.uid,
    jobOwnerEmail: user.email,
    invitedEmail: invitedEmail.toLowerCase(),
    status: 'pending',
    createdAt: serverTimestamp()
  };

  const docRef = await addDoc(collection(db, 'jobInvitations'), invitationData);
  return docRef.id;
};

/**
 * Send a job invitation to a technician
 * This is the main function called by the Jobs component
 * Parameter order: (jobId, email, jobData) - matches Jobs component
 */
export const sendJobInvitation = async (jobId, emailParam, jobData) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Must be logged in');

  // Debug: Log what we received
  console.log('📧 sendJobInvitation received:', {
    jobId,
    emailParam,
    jobData: jobData ? Object.keys(jobData) : 'N/A'
  });

  // Handle email in various formats
  let invitedEmail;
  if (typeof emailParam === 'string') {
    invitedEmail = emailParam.toLowerCase().trim();
  } else if (emailParam && typeof emailParam === 'object') {
    // Try various property names
    const emailValue = emailParam.email || emailParam.invitedEmail || emailParam.inviteeEmail || emailParam.value;
    if (typeof emailValue === 'string') {
      invitedEmail = emailValue.toLowerCase().trim();
    }
  }

  if (!invitedEmail) {
    console.error('❌ Could not extract email from:', emailParam);
    throw new Error(`Invalid email format. Received: ${JSON.stringify(emailParam)}`);
  }

  console.log('📧 Extracted email:', invitedEmail);

  // Check if invitation already exists
  const existingQuery = query(
    collection(db, 'jobInvitations'),
    where('jobId', '==', jobId),
    where('invitedEmail', '==', invitedEmail),
    where('jobOwnerId', '==', user.uid)
  );
  const existingSnapshot = await getDocs(existingQuery);
  
  if (!existingSnapshot.empty) {
    // Check if there's a pending invitation
    const pendingInvite = existingSnapshot.docs.find(d => d.data().status === 'pending');
    if (pendingInvite) {
      throw new Error('Invitation already sent to this email');
    }
  }

  // Create the invitation (pass jobData which has title, client, etc.)
  const invitationId = await createJobInvitation(jobId, jobData || {}, invitedEmail);

  // Update the job with the invited technician
  const jobRef = doc(db, 'users', user.uid, 'jobs', jobId);
  const jobSnap = await getDoc(jobRef);

  if (jobSnap.exists()) {
    const currentTechnicians = jobSnap.data().invitedTechnicians || [];
    
    // Check if already in the list
    const alreadyInList = currentTechnicians.some(
      e => e.email && e.email.toLowerCase() === invitedEmail
    );

    if (!alreadyInList) {
      await updateDoc(jobRef, {
        invitedTechnicians: arrayUnion({
          email: invitedEmail,
          status: 'pending',
          invitedAt: new Date().toISOString(),
          invitationId: invitationId
        })
      });
    }
  }

  console.log('✅ Invitation sent to:', invitedEmail);
  return invitationId;
};

/**
 * Delete invitation when removed from job
 */
export const deleteJobInvitation = async (jobId, emailParam) => {
  // Handle email as string or object
  let invitedEmail;
  if (typeof emailParam === 'string') {
    invitedEmail = emailParam.toLowerCase().trim();
  } else if (emailParam && typeof emailParam.email === 'string') {
    invitedEmail = emailParam.email.toLowerCase().trim();
  } else {
    throw new Error('Invalid email format');
  }
  
  const invitationsRef = collection(db, 'jobInvitations');
  const q = query(
    invitationsRef,
    where('jobId', '==', jobId),
    where('invitedEmail', '==', invitedEmail)
  );

  const snapshot = await getDocs(q);
  const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
  await Promise.all(deletePromises);
  
  console.log('🗑️ Invitation deleted for:', invitedEmail);
};

/**
 * Remove a technician from a job (deletes invitation and updates job)
 */
export const removeTechnicianFromJob = async (jobId, emailParam) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Must be logged in');

  // Handle email as string or object
  let invitedEmail;
  if (typeof emailParam === 'string') {
    invitedEmail = emailParam.toLowerCase().trim();
  } else if (emailParam && typeof emailParam.email === 'string') {
    invitedEmail = emailParam.email.toLowerCase().trim();
  } else {
    throw new Error('Invalid email format');
  }

  // Delete the invitation
  await deleteJobInvitation(jobId, invitedEmail);

  // Update the job to remove the technician
  const jobRef = doc(db, 'users', user.uid, 'jobs', jobId);
  const jobSnap = await getDoc(jobRef);

  if (jobSnap.exists()) {
    const currentTechnicians = jobSnap.data().invitedTechnicians || [];
    const updatedTechnicians = currentTechnicians.filter(
      e => e.email.toLowerCase() !== invitedEmail
    );

    await updateDoc(jobRef, {
      invitedTechnicians: updatedTechnicians
    });
  }

  console.log('✅ Technician removed from job:', invitedEmail);
};

/**
 * Subscribe to a shared job for real-time updates
 * This allows invited team members to see job changes in real-time
 */
export const subscribeToSharedJob = (jobId, jobOwnerId, callback) => {
  if (!jobId || !jobOwnerId) {
    console.warn('📧 subscribeToSharedJob: Missing jobId or jobOwnerId');
    return () => {}; // Return empty unsubscribe function
  }

  const jobRef = doc(db, 'users', jobOwnerId, 'jobs', jobId);
  
  return onSnapshot(
    jobRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const jobData = {
          id: docSnap.id,
          ...docSnap.data(),
          isSharedJob: true,
          jobOwnerId: jobOwnerId
        };
        callback(jobData);
      }
    },
    (error) => {
      console.error('📧 Error in shared job subscription:', error);
    }
  );
};