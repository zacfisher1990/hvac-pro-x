// components/jobs/jobsService.js
/**
 * Jobs Service for React Native
 * Handles job CRUD operations with Firebase
 * Includes support for shared jobs (via invitations)
 */

import { db, auth } from '../../firebase/firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  getDocs,
  getDoc,
  serverTimestamp,
  orderBy,
  onSnapshot
} from 'firebase/firestore';

/**
 * Get all jobs for current user (own jobs + shared jobs)
 */
export const getUserJobs = async () => {
  try {
    const userId = auth.currentUser?.uid;
    const userEmail = auth.currentUser?.email?.toLowerCase();
    
    if (!userId) throw new Error('User not authenticated');

    console.log('📋 Fetching jobs for user:', userId);

    // 1. Fetch user's own jobs
    const ownJobsRef = collection(db, 'users', userId, 'jobs');
    const ownJobsQuery = query(ownJobsRef, orderBy('createdAt', 'desc'));
    const ownJobsSnapshot = await getDocs(ownJobsQuery);
    
    const ownJobs = ownJobsSnapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data(),
      isSharedJob: false
    }));

    console.log('📋 Found own jobs:', ownJobs.length);

    // 2. Fetch accepted invitations for this user
    let sharedJobs = [];
    if (userEmail) {
      try {
        const invitationsRef = collection(db, 'jobInvitations');
        const invitationsQuery = query(
          invitationsRef,
          where('invitedEmail', '==', userEmail),
          where('status', '==', 'accepted')
        );
        const invitationsSnapshot = await getDocs(invitationsQuery);

        console.log('📋 Found accepted invitations:', invitationsSnapshot.size);

        // 3. Fetch each shared job
        const sharedJobPromises = invitationsSnapshot.docs.map(async (invDoc) => {
          const invitation = invDoc.data();
          try {
            const jobRef = doc(db, 'users', invitation.jobOwnerId, 'jobs', invitation.jobId);
            const jobSnap = await getDoc(jobRef);
            
            if (jobSnap.exists()) {
              return {
                id: jobSnap.id,
                ...jobSnap.data(),
                isSharedJob: true,
                jobOwnerId: invitation.jobOwnerId,
                jobOwnerEmail: invitation.jobOwnerEmail
              };
            }
          } catch (err) {
            console.error('Error fetching shared job:', invitation.jobId, err);
          }
          return null;
        });

        const sharedJobResults = await Promise.all(sharedJobPromises);
        sharedJobs = sharedJobResults.filter(job => job !== null);

        console.log('📋 Found shared jobs:', sharedJobs.length);
      } catch (err) {
        console.error('Error fetching shared jobs:', err);
        // Continue with own jobs only
      }
    }

    // 4. Merge and return
    const allJobs = [...ownJobs, ...sharedJobs];
    console.log('📋 Total jobs:', allJobs.length);
    
    return allJobs;
  } catch (error) {
    console.error('Error fetching jobs:', error);
    throw error;
  }
};

/**
 * Subscribe to real-time job updates (own jobs only for now)
 */
export const subscribeToJobs = (userId, callback) => {
  if (!userId) throw new Error('User not authenticated');

  const jobsRef = collection(db, 'users', userId, 'jobs');
  const q = query(jobsRef, orderBy('createdAt', 'desc'));
  
  return onSnapshot(
    q,
    async (snapshot) => {
      const ownJobs = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data(),
        isSharedJob: false
      }));
      
      console.log(`📡 Real-time update: ${ownJobs.length} own jobs`);
      
      // Also fetch shared jobs
      const userEmail = auth.currentUser?.email?.toLowerCase();
      let sharedJobs = [];
      
      if (userEmail) {
        try {
          const invitationsRef = collection(db, 'jobInvitations');
          const invitationsQuery = query(
            invitationsRef,
            where('invitedEmail', '==', userEmail),
            where('status', '==', 'accepted')
          );
          const invitationsSnapshot = await getDocs(invitationsQuery);

          const sharedJobPromises = invitationsSnapshot.docs.map(async (invDoc) => {
            const invitation = invDoc.data();
            try {
              const jobRef = doc(db, 'users', invitation.jobOwnerId, 'jobs', invitation.jobId);
              const jobSnap = await getDoc(jobRef);
              
              if (jobSnap.exists()) {
                return {
                  id: jobSnap.id,
                  ...jobSnap.data(),
                  isSharedJob: true,
                  jobOwnerId: invitation.jobOwnerId,
                  jobOwnerEmail: invitation.jobOwnerEmail
                };
              }
            } catch (err) {
              console.error('Error fetching shared job:', err);
            }
            return null;
          });

          const sharedJobResults = await Promise.all(sharedJobPromises);
          sharedJobs = sharedJobResults.filter(job => job !== null);
          
          console.log(`📡 Found ${sharedJobs.length} shared jobs`);
        } catch (err) {
          console.error('Error fetching shared jobs in subscription:', err);
        }
      }
      
      // Call callback with all jobs
      callback([...ownJobs, ...sharedJobs]);
    },
    (error) => {
      console.error('Error in real-time listener:', error);
    }
  );
};

/**
 * Create a new job
 */
export const createJob = async (jobData) => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const jobsRef = collection(db, 'users', userId, 'jobs');
    const jobWithTimestamp = {
      ...jobData,
      createdAt: serverTimestamp(),
      status: jobData.status || 'Scheduled'
    };

    const docRef = await addDoc(jobsRef, jobWithTimestamp);
    console.log('✅ Job created:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating job:', error);
    throw error;
  }
};

/**
 * Update a job
 * Handles both own jobs and shared jobs
 */
export const updateJob = async (jobId, jobData, jobOwnerId = null) => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    // Use provided jobOwnerId for shared jobs, or current user for own jobs
    const ownerId = jobOwnerId || userId;
    const jobRef = doc(db, 'users', ownerId, 'jobs', jobId);
    
    await updateDoc(jobRef, {
      ...jobData,
      updatedAt: serverTimestamp()
    });
    
    console.log('✅ Job updated:', jobId);
  } catch (error) {
    console.error('Error updating job:', error);
    throw error;
  }
};

/**
 * Delete a job (own jobs only)
 * Also removes all calendar assignments for this job
 */
export const deleteJob = async (jobId) => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    // 1. Delete all calendar assignments for this job
    try {
      const assignmentsRef = collection(db, 'users', userId, 'jobCalendarAssignments');
      const q = query(assignmentsRef, where('jobId', '==', jobId));
      const assignmentsSnapshot = await getDocs(q);
      
      if (assignmentsSnapshot.size > 0) {
        console.log(`🧹 Removing ${assignmentsSnapshot.size} calendar assignments for job`);
        const deletePromises = assignmentsSnapshot.docs.map(docSnap => 
          deleteDoc(docSnap.ref)
        );
        await Promise.all(deletePromises);
        console.log('✅ Calendar assignments removed');
      }
    } catch (assignmentError) {
      // Log but don't fail the job deletion if assignment cleanup fails
      console.error('Warning: Error cleaning up calendar assignments:', assignmentError);
    }

    // 2. Delete the job itself
    const jobRef = doc(db, 'users', userId, 'jobs', jobId);
    await deleteDoc(jobRef);
    
    console.log('✅ Job deleted:', jobId);
  } catch (error) {
    console.error('Error deleting job:', error);
    throw error;
  }
};

/**
 * Add calculation to a job
 */
export const addCalculationToJob = async (jobId, calculationData, jobOwnerId = null) => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const ownerId = jobOwnerId || userId;
    const jobRef = doc(db, 'users', ownerId, 'jobs', jobId);
    const calculationsRef = collection(jobRef, 'calculations');
    
    const calcWithTimestamp = {
      ...calculationData,
      createdAt: serverTimestamp()
    };

    const docRef = await addDoc(calculationsRef, calcWithTimestamp);
    console.log('✅ Calculation added:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error adding calculation:', error);
    throw error;
  }
};

/**
 * Get a single job by ID
 */
export const getJobById = async (jobId, jobOwnerId = null) => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    const ownerId = jobOwnerId || userId;
    const jobRef = doc(db, 'users', ownerId, 'jobs', jobId);
    const jobSnap = await getDoc(jobRef);
    
    if (!jobSnap.exists()) {
      throw new Error('Job not found');
    }

    return {
      id: jobSnap.id,
      ...jobSnap.data(),
      isSharedJob: ownerId !== userId,
      jobOwnerId: ownerId
    };
  } catch (error) {
    console.error('Error getting job:', error);
    throw error;
  }
};