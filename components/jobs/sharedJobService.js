import { doc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { auth, db } from '../../firebase/firebase';

/**
 * Hide a shared job from the current user's job list
 * This adds the job ID to the user's hiddenSharedJobs array in Firestore
 * 
 * @param {string} jobId - The ID of the shared job to hide
 * @returns {Promise<boolean>} - True if successful
 */
export const hideSharedJobFromList = async (jobId) => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be logged in to hide a job');
  }

  try {
    const userDocRef = doc(db, 'users', user.uid);
    
    await updateDoc(userDocRef, {
      hiddenSharedJobs: arrayUnion(jobId)
    });
    
    console.log(`✅ Hidden shared job ${jobId} from user's list`);
    return true;
  } catch (error) {
    console.error('Error hiding shared job:', error);
    throw error;
  }
};

/**
 * Unhide a shared job (restore it to the user's list)
 * This removes the job ID from the user's hiddenSharedJobs array
 * 
 * @param {string} jobId - The ID of the shared job to unhide
 * @returns {Promise<boolean>} - True if successful
 */
export const unhideSharedJob = async (jobId) => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be logged in to unhide a job');
  }

  try {
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      const currentHidden = userDoc.data().hiddenSharedJobs || [];
      const newHidden = currentHidden.filter(id => id !== jobId);
      
      await updateDoc(userDocRef, {
        hiddenSharedJobs: newHidden
      });
    }
    
    console.log(`✅ Unhidden shared job ${jobId}`);
    return true;
  } catch (error) {
    console.error('Error unhiding shared job:', error);
    throw error;
  }
};