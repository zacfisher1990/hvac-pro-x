import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { View, Text, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react-native';
import { getColors } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import StatusTabs from './StatusTabs';
import JobsHeader from './JobsHeader';
import AddJobSection from './AddJobSection';
import JobsList from './JobsList';
import ModalsContainer from './ModalsContainer';
import Toast from '../common/Toast';
import { useSharedJobSync } from './hooks/useSharedJobSync';
import { hideSharedJobFromList } from './sharedJobService';

// Custom Hooks
import { useJobsState } from './hooks/useJobsState';
import { useJobForm } from './hooks/useJobForm';
import { useModals } from './hooks/useModals';

// Handler creators
import { createJobHandlers } from './handlers/jobHandlers';
import { createEstimateHandlers } from './handlers/estimateHandlers';
import { createInvoiceHandlers } from './handlers/invoiceHandlers';

// Utilities
import { filterJobs, getStatusCounts } from './utils/jobsUtils';
import { openJobView, handleViewEstimateFromCard } from './utils/jobViewHelpers';

const Jobs = ({ 
  isDarkMode, 
  onNavigateToEstimates, 
  onClockedInJobChange, 
  prefilledDate, 
  navigationData, 
  onNavigateToInvoices 
}) => {
  // Get isPremium from app context for usage tracking
  const { isPremium } = useApp();

  // State from custom hooks
  const {
    jobs,
    setJobs,
    loading,
    estimates,
    setEstimates,
    isUserLoggedIn,
    loadJobs,
    loadEstimatesWithCache,
    hideSharedJob
  } = useJobsState();

  const {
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
  } = useJobForm();

  const {
    showAuthModal,
    setShowAuthModal,
    showCombinedEstimatesModal,
    setShowCombinedEstimatesModal,
    viewingSingleEstimate,
    setViewingSingleEstimate,
    viewingInvoice,
    setViewingInvoice,
    statusDropdownOpen,
    setStatusDropdownOpen
  } = useModals();

  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStatusTab, setActiveStatusTab] = useState('all');
  const [toast, setToast] = useState(null);
  const [fullscreenPhotos, setFullscreenPhotos] = useState(null);
  
  // Ref to track if we've already handled this navigation to prevent infinite loop
  const handledNavigationRef = useRef(null);

  // Get colors from centralized theme
  const colors = getColors(isDarkMode);

  // Toast helper function
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleJobUpdate = useCallback((updatedJob) => {
    console.log('📥 Handling job update:', updatedJob.id);
    setJobs(prevJobs => 
      prevJobs.map(job => 
        job.id === updatedJob.id ? updatedJob : job
      )
    );
  }, [setJobs]);

  // Create a function to clear estimate modals
  const clearEstimateModals = () => {
    setViewingSingleEstimate(null);
    setShowCombinedEstimatesModal(false);
  };

  const statusConfig = {
    'scheduled': { 
      color: '#6b7280', 
      icon: Clock, 
      label: 'Scheduled' 
    },
    'in-progress': { 
      color: colors.amber, 
      icon: AlertCircle, 
      label: 'In Progress' 
    },
    'completed': { 
      color: colors.green, 
      icon: CheckCircle, 
      label: 'Completed' 
    }
  };

  // Sync estimates when editing a job
  useEffect(() => {
    if (editingJob && estimates.length > 0 && editingJob.estimateIds?.length > 0) {
      if (editingJob.id !== lastSyncedJobId.current) {
        const linkedEstimatesArray = estimates.filter(est => 
          editingJob.estimateIds.includes(est.id)
        );
        setLinkedEstimates(linkedEstimatesArray);
        lastSyncedJobId.current = editingJob.id;
      }
    } else if (!editingJob) {
      lastSyncedJobId.current = null;
    }
  }, [estimates, editingJob, setLinkedEstimates, lastSyncedJobId]);

  // Handle prefilled date from Home calendar
  useEffect(() => {
    if (prefilledDate && isUserLoggedIn) {
      setShowAddForm(true);
      setFormData({
        title: '',
        client: '',
        location: '',
        status: 'scheduled',
        date: prefilledDate,
        time: '',
        estimatedCost: '',
        notes: '',
        estimateIds: [],
        photos: [],
        invitedTechnicians: []
      });
      setLinkedEstimates([]);
    }
  }, [prefilledDate, isUserLoggedIn, setShowAddForm, setFormData, setLinkedEstimates]);

  // Notify parent of clocked-in job changes INSTANTLY
  useEffect(() => {
    const clockedJob = jobs.find(job => job.clockedIn === true) || null;
    if (onClockedInJobChange) {
      onClockedInJobChange(clockedJob);
    }
  }, [jobs, onClockedInJobChange]);

  // Handle navigation back from Estimates
  useEffect(() => {
    if (navigationData?.openJobId) {
      loadJobs(true);
      loadEstimatesWithCache(true);
    }
  }, [navigationData?.openJobId]);

  // Separate effect to open the job after data is reloaded
  useEffect(() => {
    if (navigationData?.openJobId && jobs.length > 0 && estimates.length > 0) {
      const navigationKey = `${navigationData.openJobId}-${navigationData.newEstimateId}`;
      
      if (handledNavigationRef.current === navigationKey) {
        return;
      }

      const jobToOpen = jobs.find(j => j.id === navigationData.openJobId);
      
      if (jobToOpen && jobToOpen.estimateIds?.includes(navigationData.newEstimateId)) {
        handledNavigationRef.current = navigationKey;
        handleOpenJobView(jobToOpen);
      }
    } else if (!navigationData?.openJobId) {
      handledNavigationRef.current = null;
    }
  }, [jobs, estimates, navigationData?.openJobId, navigationData?.newEstimateId]);

  // Debug logging
  useEffect(() => {
    console.log('🔍 [Jobs.jsx] Jobs state updated:', jobs.length, 'jobs');
    jobs.forEach(job => {
      console.log(`  - ${job.id}: ${job.title}, isSharedJob:`, job.isSharedJob);
    });
  }, [jobs]);

  // Set up real-time sync for shared jobs
  useSharedJobSync(jobs, handleJobUpdate);

  // Create handlers
  const jobHandlers = createJobHandlers({
    formData,
    editingJob,
    viewingJob,
    estimates,
    resetForm,
    loadJobs,
    setJobs,
    showToast,
    isPremium  // Pass isPremium for usage tracking
  });

  const estimateHandlers = createEstimateHandlers({
    formData,
    setFormData,
    linkedEstimates,
    setLinkedEstimates,
    setShowEstimateMenu,
    showAddForm,
    viewingJob,
    resetForm,
    loadJobs,
    onNavigateToEstimates,
    estimates,
    setEstimates
  });

  const invoiceHandlers = createInvoiceHandlers({
    estimates,
    jobs,
    loadJobs,
    setViewingInvoice,
    isPremium  // Pass isPremium for usage tracking
  });

  // Specific handlers
  const handleAddJobClick = () => {
    if (!isUserLoggedIn) {
      setShowAuthModal(true);
    } else {
      setShowAddForm(true);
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
      setLinkedEstimates([]);
    }
  };

  const handleAddTechnicianToJob = async (email) => {
    const currentInvitations = formData.invitedTechnicians || [];
    
    if (currentInvitations.some(inv => inv.email === email.toLowerCase())) {
      console.warn('This technician has already been invited.');
      return;
    }
    
    if (currentInvitations.length >= 30) {
      console.warn('Maximum of 30 team members per job reached.');
      return;
    }
    
    const newInvitation = {
      email: email.toLowerCase(),
      status: 'pending',
      invitedAt: new Date().toISOString()
    };
    
    setFormData(prev => ({
      ...prev,
      invitedTechnicians: [...(prev.invitedTechnicians || []), newInvitation]
    }));
  };

  const handleRemoveTechnicianFromJob = async (email) => {
    setFormData(prev => ({
      ...prev,
      invitedTechnicians: (prev.invitedTechnicians || []).filter(
        inv => inv.email !== email.toLowerCase()
      )
    }));
  };

  const handleUpdateStatusWrapper = (jobId, newStatus) => {
    jobHandlers.handleUpdateStatus(jobId, newStatus, jobs);
    setStatusDropdownOpen(null);
  };

  const handleClockInOutWrapper = (jobId, clockIn) => {
    jobHandlers.handleClockInOut(jobId, clockIn, jobs, setJobs);
  };

  const handleOpenJobView = (job) => {
    setViewingSingleEstimate(null);
    setShowCombinedEstimatesModal(false);
    
    const jobLinkedEstimates = job.estimateIds?.length > 0 
      ? estimates.filter(est => job.estimateIds.includes(est.id))
      : [];
    
    const totalFromEstimates = jobLinkedEstimates.reduce((total, estimate) => {
      const estimateTotal = estimate.total || estimate.estimatedCost || 0;
      return total + Number(estimateTotal);
    }, 0);
    
    const costToUse = jobLinkedEstimates.length > 0 
      ? totalFromEstimates.toString() 
      : (job.estimatedCost || job.cost || '');
    
    openJobView({
      job: {
        ...job,
        estimatedCost: costToUse
      },
      estimates,
      setViewingJob,
      setEditingJob,
      setFormData,
      setLinkedEstimates
    });
  };

  const handleViewEstimateFromCardWrapper = (job) => {
    handleViewEstimateFromCard({
      job,
      estimates,
      setLinkedEstimates,
      setShowCombinedEstimatesModal,
      setViewingSingleEstimate
    });
  };

  const handleViewCombinedEstimates = () => {
    setShowCombinedEstimatesModal(true);
  };

  const handleViewSingleEstimateFromCombined = (estimate) => {
    setShowCombinedEstimatesModal(false);
    setViewingSingleEstimate(estimate);
  };

  const handleCloseSingleEstimate = () => {
    setViewingSingleEstimate(null);
    if (!editingJob && !viewingJob) {
      setShowCombinedEstimatesModal(true);
    }
  };

  const handleNavigateToInvoices = (invoice) => {
    if (onNavigateToInvoices) {
      onNavigateToInvoices(invoice.id);
    }
  };

  const handleNavigateToEstimatesFromModal = (estimate) => {
    if (onNavigateToEstimates) {
      onNavigateToEstimates('estimates', { viewEstimateId: estimate.id });
    }
  };

  const handleHideSharedJob = async (jobId) => {
    try {
      hideSharedJob(jobId);
      await hideSharedJobFromList(jobId);
    } catch (error) {
      console.error('Error hiding shared job:', error);
      loadJobs(true);
    }
  };

  const handleOpenPhotoFullscreen = (photos, index) => {
    setFullscreenPhotos({ photos, index });
  };

  // Filter and count
  const filteredJobs = useMemo(() => {
    return filterJobs(jobs, searchQuery, activeStatusTab);
  }, [jobs, searchQuery, activeStatusTab]);
  
  const statusCounts = useMemo(() => {
    return getStatusCounts(jobs);
  }, [jobs]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.mainBg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.subtext }]}>
          Loading jobs...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          isDarkMode={isDarkMode}
        />
      )}

      <ModalsContainer
        showAuthModal={showAuthModal}
        setShowAuthModal={setShowAuthModal}
        showAddForm={showAddForm}
        setShowAddForm={setShowAddForm}
        viewingJob={viewingJob}
        formData={formData}
        setFormData={setFormData}
        linkedEstimates={linkedEstimates}
        estimates={estimates}
        showEstimateMenu={showEstimateMenu}
        handleEstimateMenuOpen={estimateHandlers.handleEstimateMenuOpen}
        onSelectEstimate={estimateHandlers.handleSelectEstimate}
        onCreateNewEstimate={estimateHandlers.handleCreateNewEstimate}
        onViewEstimate={estimateHandlers.handleViewEstimate}
        onRemoveEstimate={estimateHandlers.handleRemoveEstimate}
        onAddAdditionalEstimate={estimateHandlers.handleAddAdditionalEstimate}
        handleViewCombinedEstimates={handleViewCombinedEstimates}
        estimateMenuRef={estimateMenuRef}
        resetForm={() => resetForm(clearEstimateModals)}
        handleAddJob={() => jobHandlers.handleAddJob(clearEstimateModals)}
        handleEditJob={() => jobHandlers.handleEditJob(clearEstimateModals)}
        handleDeleteJob={jobHandlers.handleDeleteJob}
        showCombinedEstimatesModal={showCombinedEstimatesModal}
        setShowCombinedEstimatesModal={setShowCombinedEstimatesModal}
        handleViewSingleEstimateFromCombined={handleViewSingleEstimateFromCombined}
        viewingSingleEstimate={viewingSingleEstimate}
        handleCloseSingleEstimate={handleCloseSingleEstimate}
        onNavigateToEstimatesFromModal={handleNavigateToEstimatesFromModal}
        viewingInvoice={viewingInvoice}
        setViewingInvoice={setViewingInvoice}
        handleSaveInvoice={invoiceHandlers.handleSaveInvoice}
        onNavigateToInvoices={handleNavigateToInvoices}
        isDarkMode={isDarkMode}
        colors={colors}
        onAddTechnician={handleAddTechnicianToJob}
        onRemoveTechnician={handleRemoveTechnicianFromJob}
        fullscreenPhotos={fullscreenPhotos}
        setFullscreenPhotos={setFullscreenPhotos}
      />

      {/* Main Content - Same structure as Tools.jsx */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
      >
        <StatusTabs
          activeStatusTab={activeStatusTab}
          setActiveStatusTab={setActiveStatusTab}
          statusCounts={statusCounts}
          colors={colors}
        />

        <JobsHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeStatusTab={activeStatusTab}
          filteredJobsCount={filteredJobs.length}
          statusConfig={statusConfig}
          colors={colors}
        />

        <AddJobSection
          handleAddJobClick={handleAddJobClick}
          isDarkMode={isDarkMode}
          colors={colors}
        />

        <JobsList
          key={`jobs-list-${jobs.length}-${jobs[0]?.id || 'empty'}`}
          filteredJobs={filteredJobs}
          searchQuery={searchQuery}
          activeStatusTab={activeStatusTab}
          statusConfig={statusConfig}
          statusDropdownOpen={statusDropdownOpen}
          setStatusDropdownOpen={setStatusDropdownOpen}
          onUpdateStatus={handleUpdateStatusWrapper}
          onViewJob={handleOpenJobView}
          onViewEstimate={handleViewEstimateFromCardWrapper}
          onViewInvoice={invoiceHandlers.handleViewInvoice}
          onClockInOut={handleClockInOutWrapper}
          estimates={estimates}
          isDarkMode={isDarkMode}
          colors={colors}
          onShowToast={showToast}
          onHideSharedJob={handleHideSharedJob}
          onOpenPhotoFullscreen={handleOpenPhotoFullscreen}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  // Match Tools.jsx exactly
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
});

export default Jobs;