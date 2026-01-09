import { useState, useRef } from 'react';

/**
 * Custom hook to manage job form state and related UI states
 * 
 * React Native version - removed document.addEventListener for click outside
 * (React Native handles this differently with Modal onRequestClose or TouchableWithoutFeedback)
 */
export const useJobForm = () => {
  const [formData, setFormData] = useState({
    title: '',
    client: '',
    location: '',
    status: 'scheduled',
    date: '',
    time: '',
    estimatedCost: '',
    notes: '',
    estimateIds: [],
    photos: [],
    invitedTechnicians: []
  });
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewingJob, setViewingJob] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [linkedEstimates, setLinkedEstimates] = useState([]);
  const [showEstimateMenu, setShowEstimateMenu] = useState(false);
  const estimateMenuRef = useRef(null);
  const lastSyncedJobId = useRef(null);

  const resetForm = (clearModals) => {
    setFormData({
      title: '',
      client: '',
      location: '',
      status: 'scheduled',
      date: '',
      time: '',
      estimatedCost: '',
      notes: '',
      estimateIds: [],
      photos: [],
      invitedTechnicians: []
    });
    setShowAddForm(false);
    setEditingJob(null);
    setViewingJob(null);
    setLinkedEstimates([]);
    
    // Clear estimate-related modals if callback provided
    if (clearModals && typeof clearModals === 'function') {
      clearModals();
    }
  };

  // Note: In React Native, click outside handling is typically done with:
  // - Modal's onRequestClose prop
  // - TouchableWithoutFeedback wrapping the content
  // - Pressable with onPress to close when tapping outside
  // The estimateMenuRef is kept for potential use but the click outside
  // handler needs to be implemented in the component using a Modal

  return {
    formData,
    setFormData,
    showAddForm,
    setShowAddForm,
    viewingJob,
    setViewingJob,
    editingJob,
    setEditingJob,
    linkedEstimates,
    setLinkedEstimates,
    showEstimateMenu,
    setShowEstimateMenu,
    estimateMenuRef,
    lastSyncedJobId,
    resetForm
  };
};