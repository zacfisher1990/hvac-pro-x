import React from 'react';
import { View } from 'react-native';
import JobModal from './JobModal';
import JobEstimatesSummaryModal from './JobEstimatesSummaryModal';
import EstimateModal from './EstimateModal';
import InvoiceViewModal from './InvoiceViewModal';
import PhotoFullscreenModal from './PhotoFullscreenModal';
import AuthModal from '../account/AuthModal';

/**
 * ModalsContainer for React Native
 * 
 * This component manages all the modal states for the Jobs feature.
 * All modals render at the TOP LEVEL to avoid touch issues caused by deep nesting.
 */

const ModalsContainer = ({
  // Auth Modal
  showAuthModal,
  setShowAuthModal,
  
  // Add Job Modal
  showAddForm,
  setShowAddForm,
  handleAddJob,
  
  // Job Modal
  viewingJob,
  formData,
  setFormData,
  linkedEstimates,
  estimates,
  showEstimateMenu,
  handleEstimateMenuOpen,
  onSelectEstimate,
  onCreateNewEstimate,
  onViewEstimate,
  onRemoveEstimate,
  onAddAdditionalEstimate,
  handleViewCombinedEstimates,
  estimateMenuRef,
  resetForm,
  handleEditJob,
  handleDeleteJob,
  
  // Combined Estimates Modal
  showCombinedEstimatesModal,
  setShowCombinedEstimatesModal,
  handleViewSingleEstimateFromCombined,
  
  // Single Estimate Modal
  viewingSingleEstimate,
  handleCloseSingleEstimate,
  onNavigateToEstimatesFromModal,
  
  // Invoice Modal
  viewingInvoice,
  setViewingInvoice,
  handleSaveInvoice,
  onNavigateToInvoices,
  
  // Photo Fullscreen Modal
  fullscreenPhotos,
  setFullscreenPhotos,
  
  // Technician invitation handlers
  onAddTechnician,
  onRemoveTechnician,
  
  isDarkMode,
  colors
}) => {
  return (
    <View>
      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Add Job Modal - only show when adding a new job */}
      {showAddForm && !viewingJob && (
        <JobModal
          viewingJob={null}
          formData={formData}
          setFormData={setFormData}
          linkedEstimate={linkedEstimates.length > 0 ? linkedEstimates[0] : null}
          linkedEstimates={linkedEstimates}
          estimates={estimates}
          showEstimateMenu={showEstimateMenu}
          setShowEstimateMenu={handleEstimateMenuOpen}
          onSelectEstimate={onSelectEstimate}
          onCreateNewEstimate={onCreateNewEstimate}
          onViewEstimate={onViewEstimate}
          onRemoveEstimate={onRemoveEstimate}
          onAddAdditionalEstimate={onAddAdditionalEstimate}
          onViewAllEstimates={handleViewCombinedEstimates}
          estimateMenuRef={estimateMenuRef}
          onClose={() => {
            setShowAddForm(false);
            resetForm();
          }}
          onSave={handleAddJob}
          onDelete={null}
          isDarkMode={isDarkMode}
          colors={colors}
          isNewJob={true}
          onAddTechnician={onAddTechnician}
          onRemoveTechnician={onRemoveTechnician}
        />
      )}

      {/* Job Modal (for viewing/editing existing jobs) */}
      {viewingJob && !showAddForm && (
        <JobModal
          viewingJob={viewingJob}
          formData={formData}
          setFormData={setFormData}
          linkedEstimate={linkedEstimates.length > 0 ? linkedEstimates[0] : null}
          linkedEstimates={linkedEstimates}
          estimates={estimates}
          showEstimateMenu={showEstimateMenu}
          setShowEstimateMenu={handleEstimateMenuOpen}
          onSelectEstimate={onSelectEstimate}
          onCreateNewEstimate={onCreateNewEstimate}
          onViewEstimate={onViewEstimate}
          onRemoveEstimate={onRemoveEstimate}
          onAddAdditionalEstimate={onAddAdditionalEstimate}
          onViewAllEstimates={handleViewCombinedEstimates}
          estimateMenuRef={estimateMenuRef}
          onClose={resetForm}
          onSave={handleEditJob}
          onDelete={handleDeleteJob}
          isDarkMode={isDarkMode}
          colors={colors}
          isNewJob={false}
          onAddTechnician={onAddTechnician}
          onRemoveTechnician={onRemoveTechnician}
        />
      )}

      {/* Combined Estimates Summary Modal */}
      {showCombinedEstimatesModal && (
        <JobEstimatesSummaryModal
          estimates={linkedEstimates}
          isDarkMode={isDarkMode}
          onClose={() => setShowCombinedEstimatesModal(false)}
          onViewSingleEstimate={handleViewSingleEstimateFromCombined}
        />
      )}

      {/* Single Estimate Detail Modal */}
      {viewingSingleEstimate && (
        <EstimateModal
          estimate={viewingSingleEstimate}
          isDarkMode={isDarkMode}
          onClose={handleCloseSingleEstimate}
          onNavigateToEstimates={onNavigateToEstimatesFromModal}
        />
      )}

      {/* Invoice View Modal */}
      {viewingInvoice && (
        <InvoiceViewModal
          invoice={viewingInvoice}
          onClose={() => setViewingInvoice(null)}
          onSave={handleSaveInvoice}
          onNavigateToInvoices={onNavigateToInvoices}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Photo Fullscreen Modal - renders at top level for reliable touch handling */}
      <PhotoFullscreenModal
        visible={fullscreenPhotos !== null}
        photos={fullscreenPhotos?.photos || []}
        initialIndex={fullscreenPhotos?.index || 0}
        onClose={() => setFullscreenPhotos(null)}
      />
    </View>
  );
};

export default ModalsContainer;