import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { FileText, Search, X } from 'lucide-react-native';
import { getColors } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { 
  getUserEstimates, 
  createEstimate, 
  updateEstimate, 
  deleteEstimate as deleteEstimateFromFirebase 
} from './estimatesService';
import { auth } from '../../firebase/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import EstimateCard from './EstimateCard';
import EstimateModal from './EstimateModal';
import AddEstimateSection from './AddEstimateSection';
import EstimateStatusTabs from './EstimateStatusTabs';
import AuthModal from '../account/AuthModal';
import Toast from '../common/Toast';
import SendEstimateModal from './SendEstimateModal';
import PhotoFullscreenModal from '../jobs/PhotoFullscreenModal';

const Estimates = ({ 
  isDarkMode, 
  jobs = [], 
  onApplyToJob, 
  pendingEstimateData, 
  onClearPendingData, 
  navigationData,
  onNavigateToJobs,
  userInfo // Add userInfo prop for business details
}) => {
  // Get isPremium from app context for usage tracking
  const { isPremium } = useApp();

  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingEstimate, setEditingEstimate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeStatusTab, setActiveStatusTab] = useState('all');
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [fullscreenPhotos, setFullscreenPhotos] = useState(null);
  const lastHandledEstimateId = useRef(null);
  
  // Send Modal State
  const [sendModalVisible, setSendModalVisible] = useState(false);
  const [selectedEstimateForSend, setSelectedEstimateForSend] = useState(null);

  const colors = getColors(isDarkMode);

  // Toast helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Photo fullscreen handler
  const handleOpenPhotoFullscreen = (photos, index) => {
    setFullscreenPhotos({ photos, index });
  };

  // Load estimates from Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        loadEstimates();
        setIsUserLoggedIn(true);
      } else {
        setEstimates([]); // Clear estimates on logout
        setLoading(false);
        setIsUserLoggedIn(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Handle pending estimate data from Jobs page
  useEffect(() => {
    if (pendingEstimateData && onClearPendingData) {
      onClearPendingData();
    }
  }, [pendingEstimateData, onClearPendingData]);

  // Handle viewing an existing estimate from navigation
  useEffect(() => {
    const viewEstimateId = navigationData?.viewEstimateId;
    
    if (viewEstimateId && estimates.length > 0 && lastHandledEstimateId.current !== viewEstimateId) {
      const estimateToView = estimates.find(e => e.id === viewEstimateId);
      if (estimateToView) {
        setEditingEstimate(estimateToView);
        lastHandledEstimateId.current = viewEstimateId;
      }
    }
    
    if (!viewEstimateId && lastHandledEstimateId.current) {
      lastHandledEstimateId.current = null;
    }
  }, [navigationData, estimates]);

  // Handle creating a new estimate from navigation (from Jobs page)
  useEffect(() => {
    if (navigationData?.createNew) {
      if (!isUserLoggedIn) {
        setShowAuthModal(true);
        return;
      }
      
      setShowAddForm(true);
      setEditingEstimate(null);
    }
  }, [navigationData, isUserLoggedIn]);

  const loadEstimates = async () => {
    try {
      const userEstimates = await getUserEstimates();
      setEstimates(userEstimates);
    } catch (error) {
      console.error('Error loading estimates:', error);
      showToast('Failed to load estimates', 'error');
    } finally {
      setLoading(false);
    }
  };

  const saveEstimate = async (estimateData) => {
    // Store what we're editing before closing modal
    const wasEditing = editingEstimate;
    const editId = editingEstimate?.id;
    
    // Close modal immediately (optimistic UI)
    setEditingEstimate(null);
    setShowAddForm(false);
    
    // Show saving toast after modal closes
    showToast('Saving...', 'saving');
    
    try {
      const dataToSave = {
        ...estimateData,
        jobId: navigationData?.jobId || estimateData.jobId || null
      };
      
      if (wasEditing) {
        await updateEstimate(editId, dataToSave);
        showToast('Estimate saved successfully');
      } else {
        // Pass isPremium for usage tracking
        const newEstimateId = await createEstimate(dataToSave, isPremium);
        showToast('Estimate saved successfully');
        
        // If this estimate was created from a job, navigate back to Jobs
        if (navigationData?.jobId && onNavigateToJobs) {
          onNavigateToJobs({ 
            openJobId: navigationData.jobId,
            newEstimateId: newEstimateId 
          });
        }
      }
      
      loadEstimates();
    } catch (error) {
      console.error('Error saving estimate:', error);
      showToast('Failed to save estimate', 'error');
    }
  };

  const startEdit = (estimate) => {
    setEditingEstimate(estimate);
  };

  const cancelEdit = () => {
    setEditingEstimate(null);
    setShowAddForm(false);
  };

  const deleteEstimate = async (id, estimateName) => {
    Alert.alert(
      'Delete Estimate',
      `Delete "${estimateName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEstimateFromFirebase(id);
              loadEstimates();
              showToast('Estimate deleted');
            } catch (error) {
              console.error('Error deleting estimate:', error);
              showToast('Failed to delete estimate', 'error');
            }
          }
        }
      ]
    );
  };

  // Handle status update
  const handleUpdateStatus = async (estimateId, newStatus) => {
    try {
      const estimate = estimates.find(est => est.id === estimateId);
      
      if (!estimate) {
        console.error('Estimate not found');
        return;
      }
      
      await updateEstimate(estimateId, {
        ...estimate,
        status: newStatus
      });
      
      loadEstimates();
      showToast(`Status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating estimate status:', error);
      showToast('Failed to update status', 'error');
    }
  };

  // Handle sending estimate
  const handleSendEstimate = (estimate) => {
    setSelectedEstimateForSend(estimate);
    setSendModalVisible(true);
  };

  // Handle successful send - update estimate with send tracking
  const handleSendSuccess = async (email, method) => {
    if (!selectedEstimateForSend) return;
    
    try {
      const currentSentCount = selectedEstimateForSend.sentCount || 0;
      
      await updateEstimate(selectedEstimateForSend.id, {
        ...selectedEstimateForSend,
        lastSentAt: new Date(),
        lastSentTo: email,
        lastSentMethod: method,
        sentCount: currentSentCount + 1,
        // Auto-update status to Pending if it was Draft
        status: selectedEstimateForSend.status === 'Draft' ? 'Pending' : selectedEstimateForSend.status
      });
      
      loadEstimates();
      showToast('Estimate sent successfully!');
    } catch (error) {
      console.error('Error updating estimate after send:', error);
      // Don't show error toast - the send was successful, just tracking failed
    }
  };

  const handleAddEstimateClick = () => {
    if (!isUserLoggedIn) {
      setShowAuthModal(true);
      return;
    }
    
    setShowAddForm(true);
    setEditingEstimate(null);
  };

  // Status counts
  const statusCounts = {
    all: estimates.length,
    Draft: estimates.filter(est => est.status === 'Draft' || !est.status).length,
    Pending: estimates.filter(est => est.status === 'Pending').length,
    Accepted: estimates.filter(est => est.status === 'Accepted').length
  };

  // Filter estimates
  const filteredEstimates = estimates.filter(est => {
    // Status filter
    if (activeStatusTab === 'Draft' && est.status !== 'Draft' && est.status) return false;
    if (activeStatusTab === 'Pending' && est.status !== 'Pending') return false;
    if (activeStatusTab === 'Accepted' && est.status !== 'Accepted') return false;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        est.name?.toLowerCase().includes(query) ||
        est.clientName?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.mainBg }]}>
        <ActivityIndicator size="large" color={colors.blue} />
        <Text style={[styles.loadingText, { color: colors.subtext }]}>
          Loading estimates...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          isDarkMode={isDarkMode}
          duration={toast.type === 'saving' ? null : 3000}
        />
      )}

      {/* Auth Modal - shown when user tries to create without being logged in */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        isDarkMode={isDarkMode}
      />

      {/* Add/Edit Estimate Modal */}
      <EstimateModal
        editingEstimate={showAddForm ? null : editingEstimate}
        onSave={saveEstimate}
        onCancel={cancelEdit}
        onDelete={deleteEstimate}
        isDarkMode={isDarkMode}
        colors={colors}
        isNewEstimate={showAddForm && !editingEstimate}
      />

      {/* Send Estimate Modal */}
      <SendEstimateModal
        visible={sendModalVisible}
        estimate={selectedEstimateForSend}
        onClose={() => {
          setSendModalVisible(false);
          setSelectedEstimateForSend(null);
        }}
        onSendSuccess={handleSendSuccess}
        userInfo={userInfo}
        isDarkMode={isDarkMode}
      />

      {/* Photo Fullscreen Modal - rendered at top level */}
      <PhotoFullscreenModal
        visible={fullscreenPhotos !== null}
        photos={fullscreenPhotos?.photos || []}
        initialIndex={fullscreenPhotos?.index || 0}
        onClose={() => setFullscreenPhotos(null)}
      />

      {/* Main Content - Same structure as Tools.jsx */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        // onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Status Tabs */}
        <EstimateStatusTabs
          activeStatusTab={activeStatusTab}
          setActiveStatusTab={setActiveStatusTab}
          statusCounts={statusCounts}
          colors={colors}
        />

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={[styles.searchInputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            <Search size={18} color={colors.subtext} style={styles.searchIcon} />
            <TextInput
              placeholder="Search estimates..."
              placeholderTextColor={colors.subtext}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={[styles.searchInput, { color: colors.text }]}
            />
            {searchQuery ? (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                style={styles.clearButton}
                activeOpacity={0.7}
              >
                <X size={18} color={colors.subtext} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {searchQuery ? 'Search Results' : 'All Estimates'}
          </Text>
          <View style={[styles.countBadge, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={[styles.countText, { color: colors.subtext }]}>
              {filteredEstimates.length} {filteredEstimates.length === 1 ? 'estimate' : 'estimates'}
            </Text>
          </View>
        </View>

        {/* Add Estimate Button */}
        <AddEstimateSection
          handleAddEstimateClick={handleAddEstimateClick}
          isDarkMode={isDarkMode}
          colors={colors}
        />

        {/* No Results Message */}
        {searchQuery && filteredEstimates.length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Search size={48} color={colors.subtext} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              No estimates match your search.
            </Text>
          </View>
        )}

        {/* Empty State */}
        {!searchQuery && estimates.length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <FileText size={48} color={colors.subtext} style={{ opacity: 0.5 }} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              No estimates yet. Create your first estimate above!
            </Text>
          </View>
        )}

        {/* Estimates List */}
        {filteredEstimates.map((estimate) => (
          <EstimateCard
            key={estimate.id}
            estimate={estimate}
            isDarkMode={isDarkMode}
            colors={colors}
            onEdit={startEdit}
            onDelete={deleteEstimate}
            onSendEstimate={handleSendEstimate}
            onUpdateStatus={handleUpdateStatus}
            onOpenPhotoFullscreen={handleOpenPhotoFullscreen}
          />
        ))}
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
  searchContainer: {
    marginBottom: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  clearButton: {
    padding: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  countBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  countText: {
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
    textAlign: 'center',
  },
});

export default Estimates;