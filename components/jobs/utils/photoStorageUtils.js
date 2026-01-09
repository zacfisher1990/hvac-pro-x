/**
 * Photo Storage Utilities for React Native
 * 
 * Handles uploading photos from React Native to Firebase Storage.
 * Key differences from web:
 * - Uses fetch with blob for file upload instead of File object
 * - Handles React Native image URIs
 */

import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../../../firebase/firebase'; // Adjust path as needed

/**
 * Convert a React Native image URI to a blob for upload
 * @param {string} uri - The local URI of the image
 * @returns {Promise<Blob>} Blob ready for upload
 */
const uriToBlob = async (uri) => {
  const response = await fetch(uri);
  const blob = await response.blob();
  return blob;
};

/**
 * Upload a single photo to Firebase Storage
 * @param {Object} photo - Photo object with uri, name, etc.
 * @param {string} jobId - The job ID to organize photos
 * @param {string} userId - The user ID for organization
 * @returns {Promise<Object>} Object containing url, name, size, and uploadedAt
 */
export const uploadJobPhoto = async (photo, jobId, userId) => {
  try {
    // Create a unique filename
    const timestamp = Date.now();
    const sanitizedFileName = (photo.name || 'photo.jpg').replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${timestamp}_${sanitizedFileName}`;
    
    // Create storage reference
    const storageRef = ref(storage, `users/${userId}/jobs/${jobId}/photos/${fileName}`);
    
    // Convert URI to blob
    const blob = await uriToBlob(photo.uri || photo.preview);
    
    // Upload file
    const snapshot = await uploadBytes(storageRef, blob);
    
    // Get download URL
    const url = await getDownloadURL(snapshot.ref);
    
    return {
      url,
      name: photo.name || fileName,
      size: photo.size || blob.size,
      uploadedAt: new Date().toISOString(),
      path: snapshot.ref.fullPath
    };
  } catch (error) {
    console.error('Error uploading photo:', error);
    throw new Error(`Failed to upload photo: ${error.message}`);
  }
};

/**
 * Upload multiple photos to Firebase Storage
 * @param {Array<Object>} photos - Array of photo objects with uri
 * @param {string} jobId - The job ID to organize photos
 * @param {string} userId - The user ID for organization
 * @param {Function} onProgress - Optional callback for progress updates
 * @returns {Promise<Array<Object>>} Array of photo objects with urls
 */
export const uploadMultipleJobPhotos = async (photos, jobId, userId, onProgress) => {
  const uploadedPhotos = [];
  const totalPhotos = photos.length;
  
  for (let i = 0; i < photos.length; i++) {
    try {
      const photo = await uploadJobPhoto(photos[i], jobId, userId);
      uploadedPhotos.push(photo);
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: totalPhotos,
          percentage: ((i + 1) / totalPhotos) * 100
        });
      }
    } catch (error) {
      console.error(`Failed to upload photo ${photos[i].name}:`, error);
      // Continue with other uploads even if one fails
    }
  }
  
  return uploadedPhotos;
};

/**
 * Delete a photo from Firebase Storage
 * @param {string} photoPath - The full path to the photo in Firebase Storage
 * @returns {Promise<void>}
 */
export const deleteJobPhoto = async (photoPath) => {
  try {
    const photoRef = ref(storage, photoPath);
    await deleteObject(photoRef);
  } catch (error) {
    console.error('Error deleting photo:', error);
    throw new Error(`Failed to delete photo: ${error.message}`);
  }
};

/**
 * Delete multiple photos from Firebase Storage
 * @param {Array<string>} photoPaths - Array of photo paths to delete
 * @returns {Promise<Array>} Array of results (success/failure for each)
 */
export const deleteMultipleJobPhotos = async (photoPaths) => {
  const results = await Promise.allSettled(
    photoPaths.map(path => deleteJobPhoto(path))
  );
  
  return results.map((result, index) => ({
    path: photoPaths[index],
    success: result.status === 'fulfilled',
    error: result.status === 'rejected' ? result.reason : null
  }));
};

/**
 * Compress an image before upload using React Native
 * Note: For React Native, you might want to use expo-image-manipulator
 * Install: npx expo install expo-image-manipulator
 */
export const compressImage = async (uri, maxWidth = 1920, quality = 0.8) => {
  try {
    // If using Expo, you can use ImageManipulator:
    // const ImageManipulator = await import('expo-image-manipulator');
    // const result = await ImageManipulator.manipulateAsync(
    //   uri,
    //   [{ resize: { width: maxWidth } }],
    //   { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
    // );
    // return result.uri;
    
    // For now, return original URI - implement compression as needed
    return uri;
  } catch (error) {
    console.error('Error compressing image:', error);
    return uri; // Return original if compression fails
  }
};

export default {
  uploadJobPhoto,
  uploadMultipleJobPhotos,
  deleteJobPhoto,
  deleteMultipleJobPhotos,
  compressImage
};