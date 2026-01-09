/**
 * Job Handlers for React Native
 * 
 * These handlers manage job CRUD operations with Firebase.
 * Most logic remains the same, with React Native specific changes for:
 * - Alert instead of window.confirm
 * - AsyncStorage instead of localStorage
 */

import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  getDoc 
} from 'firebase/firestore';
import { Alert } from 'react-native';
import { db, auth } from '../../../firebase/firebase';
import { uploadMultipleJobPhotos, deleteMultipleJobPhotos } from '../utils/photoStorageUtils';
import { createInvoiceHandlers } from './invoiceHandlers';
import { sendJobInvitation } from '../../invitations/invitationService';
import { recordItemCreation } from '../../../services/UsageLimitService';

export const createJobHandlers = ({
  formData,
  editingJob,
  viewingJob,
  estimates,
  resetForm,
  loadJobs,
  setJobs,
  showToast, // Add showToast callback for notifications
  isPremium = false // Add isPremium for usage tracking
}) => {
  /**
   * Process pending invitations after job is created
   */
  const processInvitations = async (jobId, jobData, invitations) => {
    if (!invitations || invitations.length === 0) return [];
    
    const processedInvitations = [];
    const errors = [];

    for (const invitation of invitations) {
      try {
        const invitationId = await sendJobInvitation(jobId, invitation.email, jobData);
        processedInvitations.push({
          ...invitation,
          invitationId,
          status: 'pending'
        });
      } catch (error) {
        console.error(`Failed to send invitation to ${invitation.email}:`, error);
        errors.push({ email: invitation.email, error: error.message });
      }
    }

    if (errors.length > 0) {
      console.warn('Some invitations failed:', errors);
    }

    return processedInvitations;
  };

  /**
   * Handle adding a new job with photo uploads and invitations
   */
  const handleAddJob = async (clearEstimateModals) => {
    const userId = auth.currentUser?.uid;
    
    if (!userId) {
      Alert.alert('Error', 'You must be logged in to add a job');
      return null;
    }

    try {
      if (!formData.title?.trim() || !formData.client?.trim()) {
        Alert.alert('Missing Fields', 'Please fill in all required fields (Job Title and Client Name)');
        return null;
      }

      // Get photos that need uploading (have uri but no url)
      const photosToUpload = (formData.photos || []).filter(photo => photo.uri && photo.needsUpload);
      const pendingInvitations = formData.invitedTechnicians || [];
      
      const optimisticJob = {
        id: `temp-${Date.now()}`,
        title: formData.title.trim(),
        client: formData.client.trim(),
        location: formData.location?.trim() || '',
        date: formData.date || '',
        time: formData.time || '',
        estimatedCost: formData.estimatedCost || '',
        status: formData.status || 'scheduled',
        notes: formData.notes?.trim() || '',
        estimateIds: formData.estimateIds || [],
        photos: [],
        invitedTechnicians: pendingInvitations,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _isOptimistic: true,
        _photosUploading: photosToUpload.length
      };

      // Close modal first (optimistic UI)
      resetForm(clearEstimateModals);
      console.log('📊 Modal closed immediately (optimistic UI)');

      // Show saving toast AFTER modal closes
      if (showToast) {
        showToast('Saving...', 'saving');
      }

      // Update state with optimistic job
      setJobs(currentJobs => [optimisticJob, ...currentJobs]);
      console.log('💾 Optimistic job added to state immediately');

      const jobData = {
        title: formData.title.trim(),
        client: formData.client.trim(),
        location: formData.location?.trim() || '',
        date: formData.date || '',
        time: formData.time || '',
        estimatedCost: formData.estimatedCost || '',
        status: formData.status || 'scheduled',
        notes: formData.notes?.trim() || '',
        estimateIds: formData.estimateIds || [],
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        photos: [],
        invitedTechnicians: []
      };

      const jobRef = await addDoc(collection(db, 'users', userId, 'jobs'), jobData);
      const jobId = jobRef.id;

      console.log('✅ Job created in Firebase:', jobId);

      // Record item creation for usage tracking
      await recordItemCreation('jobs', isPremium);
      console.log('📊 Job creation recorded for usage tracking');

      // Process pending invitations
      let processedInvitations = [];
      if (pendingInvitations.length > 0) {
        console.log('📧 Processing', pendingInvitations.length, 'team member invitations...');
        processedInvitations = await processInvitations(jobId, {
          title: formData.title.trim(),
          client: formData.client.trim(),
          location: formData.location?.trim() || '',
          date: formData.date || ''
        }, pendingInvitations);
        
        if (processedInvitations.length > 0) {
          await updateDoc(doc(db, 'users', userId, 'jobs', jobId), {
            invitedTechnicians: processedInvitations,
            updatedAt: serverTimestamp()
          });
          console.log('✅ Job updated with', processedInvitations.length, 'invitations');
        }
      }

      // Auto-create invoice if cost exists
      let invoiceId = null;
      const hasEstimates = formData.estimateIds && formData.estimateIds.length > 0;
      const hasEstimatedCost = formData.estimatedCost && parseFloat(formData.estimatedCost) > 0;
      
      if (hasEstimates || hasEstimatedCost) {
        try {
          console.log('💳 Creating invoice automatically...');
          const invoiceHandlers = createInvoiceHandlers({
            estimates,
            jobs: [],
            loadJobs: () => {},
            setViewingInvoice: () => {}
          });
          
          invoiceId = await invoiceHandlers.createInvoiceForJob({
            ...jobData,
            id: jobId,
            title: jobData.title || jobData.name
          });
          
          if (invoiceId) {
            console.log('✅ Invoice auto-created:', invoiceId);
            await updateDoc(doc(db, 'users', userId, 'jobs', jobId), {
              invoiceId: invoiceId,
              updatedAt: serverTimestamp()
            });
          }
        } catch (error) {
          console.error('⚠️ Failed to auto-create invoice:', error);
        }
      }

      // Upload photos
      let uploadedPhotos = [];
      if (photosToUpload.length > 0) {
        console.log(`📸 Uploading ${photosToUpload.length} photos...`);
        uploadedPhotos = await uploadMultipleJobPhotos(
          photosToUpload,
          jobId,
          userId,
          (progress) => {
            console.log(`Photo upload progress: ${progress.percentage}%`);
          }
        );

        await updateDoc(doc(db, 'users', userId, 'jobs', jobId), {
          photos: uploadedPhotos,
          updatedAt: serverTimestamp()
        });
        console.log('✅ Photos uploaded successfully');
      }

      console.log('📊 Reloading with real job data');
      await loadJobs(true);

      // Show success toast
      if (showToast) {
        showToast('Job saved successfully');
      }

      return jobId;

    } catch (error) {
      console.error('❌ Error adding job:', error);
      Alert.alert('Error', 'Failed to add job. Please try again.');
      // Show error toast
      if (showToast) {
        showToast('Failed to save job', 'error');
      }
      await loadJobs(true);
      return null;
    }
  };

  /**
   * Handle editing an existing job
   */
  const handleEditJob = async (clearEstimateModals) => {
    if (!editingJob) return;

    const userId = auth.currentUser?.uid;
    
    if (!userId) {
      Alert.alert('Error', 'You must be logged in to edit a job');
      return;
    }

    // Prevent editing shared jobs (view-only)
    if (editingJob.isSharedJob) {
      Alert.alert('Cannot Edit', 'You can only view shared jobs, not edit them.');
      return;
    }

    try {
      if (!formData.title?.trim() || !formData.client?.trim()) {
        Alert.alert('Missing Fields', 'Please fill in all required fields (Job Title and Client Name)');
        return;
      }

      const jobId = editingJob.id;
      
      // Get existing photos and new photos
      const existingPhotos = (formData.photos || []).filter(photo => photo.url && !photo.needsUpload);
      const photosToUpload = (formData.photos || []).filter(photo => photo.uri && photo.needsUpload);
      const pendingInvitations = formData.invitedTechnicians || [];
      const existingInvitations = editingJob.invitedTechnicians || [];
      const existingInvoiceId = editingJob.invoiceId;

      // Close modal first (optimistic UI)
      resetForm(clearEstimateModals);

      // Show saving toast
      if (showToast) {
        showToast('Saving...', 'saving');
      }

      // Find photos that were deleted
      const originalPhotoIds = (editingJob.photos || []).map(p => p.id);
      const currentPhotoIds = existingPhotos.map(p => p.id);
      const deletedPhotoIds = originalPhotoIds.filter(id => !currentPhotoIds.includes(id));
      
      // Delete removed photos from storage
      if (deletedPhotoIds.length > 0) {
        const photosToDelete = (editingJob.photos || [])
          .filter(p => deletedPhotoIds.includes(p.id))
          .map(p => p.path)
          .filter(Boolean);
        
        if (photosToDelete.length > 0) {
          await deleteMultipleJobPhotos(photosToDelete);
          console.log('🗑️ Deleted', photosToDelete.length, 'removed photos');
        }
      }

      // Upload new photos
      let newUploadedPhotos = [];
      if (photosToUpload.length > 0) {
        console.log(`📸 Uploading ${photosToUpload.length} new photos...`);
        newUploadedPhotos = await uploadMultipleJobPhotos(
          photosToUpload,
          jobId,
          userId,
          (progress) => {
            console.log(`Photo upload progress: ${progress.percentage}%`);
          }
        );
      }

      // Combine existing and new photos
      const allPhotos = [...existingPhotos, ...newUploadedPhotos];

      // Process new invitations (ones not already in existing)
      const existingEmails = existingInvitations.map(inv => inv.email.toLowerCase());
      const newInvitations = pendingInvitations.filter(
        inv => !existingEmails.includes(inv.email.toLowerCase())
      );

      let processedNewInvitations = [];
      if (newInvitations.length > 0) {
        console.log('📧 Processing', newInvitations.length, 'new team member invitations...');
        processedNewInvitations = await processInvitations(jobId, {
          title: formData.title.trim(),
          client: formData.client.trim(),
          location: formData.location?.trim() || '',
          date: formData.date || ''
        }, newInvitations);
      }

      // Combine existing and new invitations
      const allInvitations = [...existingInvitations, ...processedNewInvitations];

      const jobData = {
        title: formData.title.trim(),
        client: formData.client.trim(),
        location: formData.location?.trim() || '',
        date: formData.date || '',
        time: formData.time || '',
        estimatedCost: formData.estimatedCost || '',
        status: formData.status || 'scheduled',
        notes: formData.notes?.trim() || '',
        estimateIds: formData.estimateIds || [],
        photos: allPhotos,
        invitedTechnicians: allInvitations,
        updatedAt: serverTimestamp(),
      };

      await updateDoc(doc(db, 'users', userId, 'jobs', jobId), jobData);

      console.log('✅ Job updated in Firebase:', jobId);
      
      // Auto-create invoice if needed
      const hasEstimates = formData.estimateIds && formData.estimateIds.length > 0;
      const hasEstimatedCost = formData.estimatedCost && parseFloat(formData.estimatedCost) > 0;
      
      if ((hasEstimates || hasEstimatedCost) && !existingInvoiceId) {
        try {
          const invoiceHandlers = createInvoiceHandlers({
            estimates,
            jobs: [],
            loadJobs: () => {},
            setViewingInvoice: () => {}
          });
          
          const invoiceId = await invoiceHandlers.createInvoiceForJob({
            ...jobData,
            id: jobId,
            title: jobData.title
          });
          
          if (invoiceId) {
            await updateDoc(doc(db, 'users', userId, 'jobs', jobId), {
              invoiceId: invoiceId,
              updatedAt: serverTimestamp()
            });
          }
        } catch (error) {
          console.error('⚠️ Failed to auto-create invoice:', error);
        }
      }
      
      await loadJobs(true);

      // Show success toast
      if (showToast) {
        showToast('Job saved successfully');
      }

    } catch (error) {
      console.error('❌ Error updating job:', error);
      Alert.alert('Error', 'Failed to update job. Please try again.');
      // Show error toast
      if (showToast) {
        showToast('Failed to save job', 'error');
      }
    }
  };

  /**
   * Handle deleting a job
   */
  const handleDeleteJob = async (jobId) => {
    return new Promise((resolve) => {
      Alert.alert(
        'Delete Job',
        'Are you sure you want to delete this job? This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
          { 
            text: 'Delete', 
            style: 'destructive',
            onPress: async () => {
              const userId = auth.currentUser?.uid;
              
              if (!userId) {
                Alert.alert('Error', 'You must be logged in to delete a job');
                resolve(false);
                return;
              }

              try {
                const jobDoc = await getDoc(doc(db, 'users', userId, 'jobs', jobId));
                const jobData = jobDoc.data();
                
                // Delete associated photos
                if (jobData?.photos && jobData.photos.length > 0) {
                  const photoPaths = jobData.photos.map(photo => photo.path).filter(Boolean);
                  if (photoPaths.length > 0) {
                    await deleteMultipleJobPhotos(photoPaths);
                    console.log('🗑️ Deleted', photoPaths.length, 'photos from storage');
                  }
                }

                await deleteDoc(doc(db, 'users', userId, 'jobs', jobId));
                resetForm();
                await loadJobs(true);

                console.log('✅ Job deleted successfully');
                
                // Show success toast for deletion
                if (showToast) {
                  showToast('Job deleted');
                }
                
                resolve(true);
              } catch (error) {
                console.error('❌ Error deleting job:', error);
                Alert.alert('Error', 'Failed to delete job. Please try again.');
                if (showToast) {
                  showToast('Failed to delete job', 'error');
                }
                resolve(false);
              }
            }
          }
        ]
      );
    });
  };

  /**
   * Handle updating job status
   * Supports both own jobs and shared jobs
   */
  const handleUpdateStatus = async (jobId, newStatus, jobs) => {
    const userId = auth.currentUser?.uid;
    
    if (!userId) return;

    try {
      // Find the job to check if it's shared
      const job = jobs.find(j => j.id === jobId);
      if (!job) return;

      // Use jobOwnerId for shared jobs, current userId for own jobs
      const ownerId = job.isSharedJob ? job.jobOwnerId : userId;
      
      const jobRef = doc(db, 'users', ownerId, 'jobs', jobId);
      await updateDoc(jobRef, {
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      await loadJobs(true);
      
      if (showToast) {
        showToast(`Status updated to ${newStatus}`);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      Alert.alert('Error', 'Failed to update status. Please try again.');
      if (showToast) {
        showToast('Failed to update status', 'error');
      }
    }
  };

  /**
   * Handle clock in/out with optimistic UI updates
   * Supports both own jobs and shared jobs
   */
  const handleClockInOut = async (jobId, clockIn, jobs, setJobs) => {
    const userId = auth.currentUser?.uid;
    const userEmail = auth.currentUser?.email;
    
    if (!userId) return;

    try {
      const job = jobs.find(j => j.id === jobId);
      if (!job) return;

      // Check if another job is already clocked in
      if (clockIn) {
        const clockedInJob = jobs.find(j => j.clockedIn && j.id !== jobId);
        if (clockedInJob) {
          Alert.alert('Already Clocked In', 'Please clock out of the current job before clocking into a new one.');
          return;
        }
      }

      // Optimistic update
      const now = new Date();
      let optimisticJob;

      if (clockIn) {
        optimisticJob = {
          ...job,
          clockedIn: true,
          currentSessionStart: now.toISOString(),
          currentSessionUser: userEmail, // Track who is clocked in
          updatedAt: now.toISOString()
        };
      } else {
        const currentSessionStart = new Date(job.currentSessionStart);
        const sessionDuration = (now - currentSessionStart) / 1000;

        const workSessions = job.workSessions || [];
        const newSession = {
          startTime: job.currentSessionStart,
          endTime: now.toISOString(),
          duration: sessionDuration,
          userEmail: userEmail, // Track who worked this session
          userId: userId
        };

        optimisticJob = {
          ...job,
          clockedIn: false,
          currentSessionStart: null,
          currentSessionUser: null,
          workSessions: [...workSessions, newSession],
          updatedAt: now.toISOString()
        };
      }

      // Update state instantly
      const optimisticJobs = jobs.map(j => j.id === jobId ? optimisticJob : j);
      setJobs(optimisticJobs);

      console.log(`⚡ Optimistic ${clockIn ? 'clock in' : 'clock out'} - UI updated instantly`);

      // FIXED: Use jobOwnerId for shared jobs, current userId for own jobs
      const ownerId = job.isSharedJob ? job.jobOwnerId : userId;
      const jobRef = doc(db, 'users', ownerId, 'jobs', jobId);

      console.log(`📝 Updating job at: users/${ownerId}/jobs/${jobId} (isSharedJob: ${job.isSharedJob})`);

      if (clockIn) {
        await updateDoc(jobRef, {
          clockedIn: true,
          currentSessionStart: now.toISOString(),
          currentSessionUser: userEmail,
          updatedAt: serverTimestamp()
        });
      } else {
        await updateDoc(jobRef, {
          clockedIn: false,
          currentSessionStart: null,
          currentSessionUser: null,
          workSessions: optimisticJob.workSessions,
          updatedAt: serverTimestamp()
        });
      }

      console.log(`✅ Firebase synced for ${clockIn ? 'clock in' : 'clock out'}`);

      // Background reload
      loadJobs(true).catch(err => {
        console.warn('Background reload failed, keeping optimistic state:', err);
      });

    } catch (error) {
      console.error('Error toggling clock:', error);
      Alert.alert('Error', 'Failed to update clock status. Please try again.');
      await loadJobs(true);
    }
  };

  return {
    handleAddJob,
    handleEditJob,
    handleDeleteJob,
    handleUpdateStatus,
    handleClockInOut
  };
};