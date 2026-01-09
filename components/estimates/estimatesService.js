/**
 * Estimates Service for React Native
 * Handles all Firestore operations for estimates
 */
import { auth, db, storage } from '../../firebase/firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs,
  getDoc,
  query, 
  where,
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { recordItemCreation } from '../../services/UsageLimitService';

const ESTIMATES_COLLECTION = 'estimates';

/**
 * Upload a single photo to Firebase Storage
 */
const uploadPhoto = async (userId, estimateId, photo) => {
  try {
    // If photo already has a URL (already uploaded), skip
    if (photo.url && !photo.needsUpload) {
      return photo;
    }

    const uri = photo.uri || photo.preview;
    if (!uri) {
      console.error('No URI for photo');
      return null;
    }

    // Create unique filename
    const filename = `${Date.now()}_${photo.name || 'photo.jpg'}`;
    const storagePath = `users/${userId}/estimates/${estimateId}/photos/${filename}`;
    const storageRef = ref(storage, storagePath);

    // Fetch the image and convert to blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Firebase Storage
    await uploadBytes(storageRef, blob);

    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);

    return {
      url: downloadURL,
      name: photo.name || filename,
      storagePath: storagePath,
      uploadedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error uploading photo:', error);
    return null;
  }
};

/**
 * Upload multiple photos for an estimate
 */
const uploadEstimatePhotos = async (userId, estimateId, photos) => {
  if (!photos || photos.length === 0) return [];

  const uploadedPhotos = await Promise.all(
    photos.map(photo => uploadPhoto(userId, estimateId, photo))
  );

  // Filter out failed uploads
  return uploadedPhotos.filter(photo => photo !== null);
};

/**
 * Get all estimates for the current user
 */
export const getUserEstimates = async () => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const estimatesRef = collection(db, ESTIMATES_COLLECTION);
    const q = query(
      estimatesRef, 
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    const estimates = [];
    querySnapshot.forEach((doc) => {
      estimates.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return estimates;
  } catch (error) {
    console.error('Error getting estimates:', error);
    throw error;
  }
};

/**
 * Get the next estimate number
 */
export const getNextEstimateNumber = async () => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const estimates = await getUserEstimates();
    
    if (estimates.length === 0) {
      return 'EST-001';
    }

    const numbers = estimates
      .map(est => {
        const match = est.estimateNumber?.match(/EST-(\d+)/);
        return match ? parseInt(match[1]) : 0;
      })
      .filter(num => num > 0);

    if (numbers.length === 0) {
      return 'EST-001';
    }

    const maxNumber = Math.max(...numbers);
    const nextNumber = maxNumber + 1;
    return `EST-${String(nextNumber).padStart(3, '0')}`;
  } catch (error) {
    console.error('Error getting next estimate number:', error);
    return 'EST-001';
  }
};

/**
 * Create a new estimate
 * @param {Object} estimateData - The estimate data
 * @param {boolean} isPremium - Whether the user has a premium subscription (for usage tracking)
 */
export const createEstimate = async (estimateData, isPremium = false) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const estimateNumber = await getNextEstimateNumber();

    // Extract photos from estimate data
    const { photos, ...dataWithoutPhotos } = estimateData;

    // Create the estimate document first (without photos)
    const docRef = await addDoc(collection(db, ESTIMATES_COLLECTION), {
      userId: user.uid,
      ...dataWithoutPhotos,
      photos: [], // Start with empty, will update after upload
      estimateNumber,
      status: estimateData.status || 'Draft',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    console.log('✅ Estimate created with number:', estimateNumber);

    // Record estimate creation for usage tracking
    await recordItemCreation('estimates', isPremium);
    console.log('📊 Estimate creation recorded for usage tracking');

    // Upload photos if any
    if (photos && photos.length > 0) {
      console.log(`Uploading ${photos.length} photos for estimate ${docRef.id}`);
      const uploadedPhotos = await uploadEstimatePhotos(user.uid, docRef.id, photos);
      
      if (uploadedPhotos.length > 0) {
        await updateDoc(docRef, { photos: uploadedPhotos });
        console.log(`Uploaded ${uploadedPhotos.length} photos successfully`);
      }
    }
    
    // If this estimate is linked to a job, update the job
    if (estimateData.jobId) {
      console.log('Linking estimate to job:', estimateData.jobId);
      try {
        const jobRef = doc(db, 'users', user.uid, 'jobs', estimateData.jobId);
        const jobDoc = await getDoc(jobRef);
        
        if (jobDoc.exists()) {
          const jobData = jobDoc.data();
          const currentEstimateIds = jobData.estimateIds || [];
          const newEstimateIds = [...currentEstimateIds, docRef.id];
          
          // Calculate total cost from all estimates for this job
          const estimatesQuery = query(
            collection(db, ESTIMATES_COLLECTION),
            where('userId', '==', user.uid),
            where('jobId', '==', estimateData.jobId)
          );
          const estimatesSnapshot = await getDocs(estimatesQuery);
          
          let totalCost = 0;
          estimatesSnapshot.forEach((doc) => {
            const est = doc.data();
            totalCost += Number(est.total || est.estimatedCost || 0);
          });
          
          console.log(`Updating job cost to $${totalCost}`);
          
          await updateDoc(jobRef, {
            estimateIds: newEstimateIds,
            estimatedCost: totalCost.toString(),
            updatedAt: serverTimestamp()
          });
          
          console.log('Estimate linked to job successfully');
        }
      } catch (error) {
        console.error('Error linking estimate to job:', error);
      }
    }
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating estimate:', error);
    throw error;
  }
};

/**
 * Update an existing estimate
 */
export const updateEstimate = async (estimateId, estimateData) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Extract photos from estimate data
    const { photos, ...dataWithoutPhotos } = estimateData;

    // Handle photo uploads
    let finalPhotos = [];
    if (photos && photos.length > 0) {
      // Separate already uploaded photos from new ones
      const existingPhotos = photos.filter(p => p.url && !p.needsUpload);
      const newPhotos = photos.filter(p => p.needsUpload || (!p.url && p.uri));

      if (newPhotos.length > 0) {
        console.log(`Uploading ${newPhotos.length} new photos for estimate ${estimateId}`);
        const uploadedPhotos = await uploadEstimatePhotos(user.uid, estimateId, newPhotos);
        finalPhotos = [...existingPhotos, ...uploadedPhotos];
      } else {
        finalPhotos = existingPhotos;
      }
    }

    const estimateRef = doc(db, ESTIMATES_COLLECTION, estimateId);
    await updateDoc(estimateRef, {
      ...dataWithoutPhotos,
      photos: finalPhotos,
      updatedAt: serverTimestamp()
    });
    
    // Recalculate job cost if linked
    if (estimateData.jobId) {
      console.log('Recalculating cost for job:', estimateData.jobId);
      try {
        const jobRef = doc(db, 'users', user.uid, 'jobs', estimateData.jobId);
        const jobDoc = await getDoc(jobRef);
        
        if (jobDoc.exists()) {
          const estimatesQuery = query(
            collection(db, ESTIMATES_COLLECTION),
            where('userId', '==', user.uid),
            where('jobId', '==', estimateData.jobId)
          );
          const estimatesSnapshot = await getDocs(estimatesQuery);
          
          let totalCost = 0;
          estimatesSnapshot.forEach((doc) => {
            const est = doc.data();
            if (doc.id === estimateId) {
              totalCost += Number(estimateData.total || estimateData.estimatedCost || 0);
            } else {
              totalCost += Number(est.total || est.estimatedCost || 0);
            }
          });
          
          await updateDoc(jobRef, {
            estimatedCost: totalCost.toString(),
            updatedAt: serverTimestamp()
          });
        }
      } catch (error) {
        console.error('Error recalculating job cost:', error);
      }
    }
  } catch (error) {
    console.error('Error updating estimate:', error);
    throw error;
  }
};

/**
 * Delete an estimate
 */
export const deleteEstimate = async (estimateId) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const estimateRef = doc(db, ESTIMATES_COLLECTION, estimateId);
    const estimateDoc = await getDoc(estimateRef);
    
    if (!estimateDoc.exists()) {
      throw new Error('Estimate not found');
    }
    
    const estimateData = estimateDoc.data();
    const jobId = estimateData.jobId;
    
    await deleteDoc(estimateRef);
    
    // Update job if linked
    if (jobId) {
      try {
        const jobRef = doc(db, 'users', user.uid, 'jobs', jobId);
        const jobDoc = await getDoc(jobRef);
        
        if (jobDoc.exists()) {
          const jobData = jobDoc.data();
          const currentEstimateIds = jobData.estimateIds || [];
          const newEstimateIds = currentEstimateIds.filter(id => id !== estimateId);
          
          let totalCost = 0;
          if (newEstimateIds.length > 0) {
            const estimatesQuery = query(
              collection(db, ESTIMATES_COLLECTION),
              where('userId', '==', user.uid),
              where('jobId', '==', jobId)
            );
            const estimatesSnapshot = await getDocs(estimatesQuery);
            
            estimatesSnapshot.forEach((doc) => {
              const est = doc.data();
              totalCost += Number(est.total || est.estimatedCost || 0);
            });
          }
          
          await updateDoc(jobRef, {
            estimateIds: newEstimateIds,
            estimatedCost: totalCost.toString(),
            updatedAt: serverTimestamp()
          });
        }
      } catch (error) {
        console.error('Error updating job after estimate deletion:', error);
      }
    }
  } catch (error) {
    console.error('Error deleting estimate:', error);
    throw error;
  }
};

/**
 * Update estimate status
 */
export const updateEstimateStatus = async (estimateId, status) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const estimateRef = doc(db, ESTIMATES_COLLECTION, estimateId);
    await updateDoc(estimateRef, {
      status: status,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating estimate status:', error);
    throw error;
  }
};

/**
 * Record that an estimate was sent
 */
export const recordEstimateSent = async (estimateId, recipientEmail) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const estimateRef = doc(db, ESTIMATES_COLLECTION, estimateId);
    const estimateDoc = await getDoc(estimateRef);
    
    if (!estimateDoc.exists()) {
      throw new Error('Estimate not found');
    }
    
    const currentData = estimateDoc.data();
    const currentSentCount = currentData.sentCount || 0;

    await updateDoc(estimateRef, {
      lastSentAt: serverTimestamp(),
      lastSentTo: recipientEmail,
      sentCount: currentSentCount + 1,
      status: currentData.status === 'Draft' ? 'Pending' : currentData.status,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error recording estimate sent:', error);
    throw error;
  }
};