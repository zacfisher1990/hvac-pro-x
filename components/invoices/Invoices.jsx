import React, { useState, useEffect, useCallback } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { FileText, Search, X } from 'lucide-react-native';
import { getColors } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../firebase/firebase';
import { 
  getUserInvoices, 
  createInvoice, 
  updateInvoice, 
  deleteInvoice 
} from './invoicesService';
import InvoiceModal from './InvoiceModal';
import AddInvoiceSection from './AddInvoiceSection';
import InvoiceCard from './InvoiceCard';
import InvoiceStatusTabs from './InvoiceStatusTabs';
import AuthModal from '../account/AuthModal';
import Toast from '../common/Toast';
import SendInvoiceModal from './SendInvoiceModal';

function Invoices({ 
  isDarkMode = false, 
  estimates = [], 
  jobs = [], 
  navigationData,
  userInfo,
  userData
}) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [toast, setToast] = useState(null);
  
  // Send Modal State
  const [sendModalVisible, setSendModalVisible] = useState(false);
  const [selectedInvoiceForSend, setSelectedInvoiceForSend] = useState(null);

  const colors = getColors(isDarkMode);

  // Toast helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Load invoices function
  const loadInvoices = useCallback(async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }
      
      const userInvoices = await getUserInvoices();
      setInvoices(userInvoices);
    } catch (error) {
      console.error('Error loading invoices:', error);
      showToast('Failed to load invoices', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial auth state check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsUserLoggedIn(true);
        loadInvoices();
      } else {
        setLoading(false);
        setIsUserLoggedIn(false);
        setInvoices([]);
      }
    });
    return () => unsubscribe();
  }, [loadInvoices]);

  // Reload invoices when tab comes into focus
  useFocusEffect(
    useCallback(() => {
      if (isUserLoggedIn) {
        console.log('Invoices tab focused - reloading invoices...');
        loadInvoices();
      }
    }, [isUserLoggedIn, loadInvoices])
  );

  // Handle navigation from Jobs component
  useEffect(() => {
    if (navigationData?.viewInvoiceId && invoices.length > 0) {
      const invoiceToEdit = invoices.find(inv => inv.id === navigationData.viewInvoiceId);
      if (invoiceToEdit) {
        console.log('Auto-opening invoice editor for:', invoiceToEdit.invoiceNumber);
        setEditingInvoice(invoiceToEdit);
      }
    }
  }, [navigationData, invoices]);

  const saveInvoice = async (invoiceData) => {
    try {
      if (editingInvoice) {
        await updateInvoice(editingInvoice.id, invoiceData);
        showToast('Invoice updated successfully');
      } else {
        await createInvoice(invoiceData);
        showToast('Invoice created successfully');
      }
      
      setEditingInvoice(null);
      setShowAddForm(false);
      loadInvoices();
    } catch (error) {
      console.error('Error saving invoice:', error);
      showToast('Failed to save invoice', 'error');
    }
  };

  const startEdit = (invoice) => {
    setEditingInvoice(invoice);
  };

  const cancelEdit = () => {
    setEditingInvoice(null);
    setShowAddForm(false);
  };

  const handleDeleteInvoice = async (id, invoiceNumber) => {
    Alert.alert(
      'Delete Invoice',
      `Delete invoice ${invoiceNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteInvoice(id);
              loadInvoices();
              showToast('Invoice deleted');
            } catch (error) {
              console.error('Error deleting invoice:', error);
              showToast('Failed to delete invoice', 'error');
            }
          }
        }
      ]
    );
  };

  const handleUpdateInvoiceStatus = async (invoiceId, newStatus) => {
    try {
      const invoice = invoices.find(inv => inv.id === invoiceId);
      
      if (!invoice) {
        console.error('Invoice not found');
        return;
      }
      
      await updateInvoice(invoiceId, {
        ...invoice,
        status: newStatus
      });
      
      loadInvoices();
      showToast(`Status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating invoice status:', error);
      showToast('Failed to update status', 'error');
    }
  };

  const handleViewInvoice = (invoice) => {
    startEdit(invoice);
  };

  // Handle sending invoice - opens the modal
  const handleSendInvoice = (invoice) => {
    setSelectedInvoiceForSend(invoice);
    setSendModalVisible(true);
  };

  // Handle successful send - update invoice with send tracking
  const handleSendSuccess = async (email, method) => {
    if (!selectedInvoiceForSend) return;
    
    try {
      const currentSentCount = selectedInvoiceForSend.sentCount || 0;
      
      await updateInvoice(selectedInvoiceForSend.id, {
        ...selectedInvoiceForSend,
        lastSentAt: new Date(),
        lastSentTo: email,
        lastSentMethod: method,
        sentCount: currentSentCount + 1,
        // Auto-update status to Pending if it was Draft
        status: selectedInvoiceForSend.status === 'Draft' ? 'Pending' : selectedInvoiceForSend.status
      });
      
      loadInvoices();
      showToast('Invoice sent successfully!');
    } catch (error) {
      console.error('Error updating invoice after send:', error);
      // Don't show error toast - the send was successful, just tracking failed
    }
  };

  const handleAddInvoiceClick = () => {
    if (!isUserLoggedIn) {
      setShowAuthModal(true);
      return;
    }
    
    setShowAddForm(true);
    setEditingInvoice(null);
  };

  // Calculate status counts
  const statusCounts = {
    all: invoices.length,
    Draft: invoices.filter(inv => inv.status === 'Draft' || !inv.status).length,
    Pending: invoices.filter(inv => inv.status === 'Pending').length,
    Paid: invoices.filter(inv => inv.status === 'Paid').length
  };

  // Filter by status
  const statusFiltered = invoices.filter(inv => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'Draft') return inv.status === 'Draft' || !inv.status;
    return inv.status === statusFilter;
  });

  // Then filter by search query
  const filteredInvoices = statusFiltered.filter(inv => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      inv.invoiceNumber?.toLowerCase().includes(query) ||
      inv.clientName?.toLowerCase().includes(query) ||
      inv.client?.toLowerCase().includes(query) ||
      inv.description?.toLowerCase().includes(query) ||
      inv.status?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.mainBg }]}>
        <ActivityIndicator size="large" color={colors.blue} />
        <Text style={[styles.loadingText, { color: colors.subtext }]}>
          Loading invoices...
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
        />
      )}

      {/* Auth Modal - shown when user tries to create without being logged in */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        isDarkMode={isDarkMode}
      />

      {/* Add/Edit Invoice Modal */}
      <InvoiceModal
        editingInvoice={showAddForm ? null : editingInvoice}
        onSave={saveInvoice}
        onCancel={cancelEdit}
        onDelete={handleDeleteInvoice}
        isDarkMode={isDarkMode}
        colors={colors}
        isNewInvoice={showAddForm && !editingInvoice}
        estimates={estimates}
        jobs={jobs}
        invoices={invoices}
      />

      {/* Send Invoice Modal */}
      <SendInvoiceModal
        visible={sendModalVisible}
        invoice={selectedInvoiceForSend}
        onClose={() => {
          setSendModalVisible(false);
          setSelectedInvoiceForSend(null);
        }}
        onSendSuccess={handleSendSuccess}
        userInfo={userInfo}
        userData={userData}
        isDarkMode={isDarkMode}
      />

      {/* Main Content - Same structure as Tools.jsx */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
      >
        {/* Status Tabs */}
        <InvoiceStatusTabs
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          statusCounts={statusCounts}
          colors={colors}
        />

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={[styles.searchInputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            <Search size={18} color={colors.subtext} style={styles.searchIcon} />
            <TextInput
              placeholder="Search invoices..."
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
            {searchQuery ? 'Search Results' : 'All Invoices'}
          </Text>
          <View style={[styles.countBadge, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={[styles.countText, { color: colors.subtext }]}>
              {filteredInvoices.length} {filteredInvoices.length === 1 ? 'invoice' : 'invoices'}
            </Text>
          </View>
        </View>

        {/* Add Invoice Button */}
        <AddInvoiceSection
          handleAddInvoiceClick={handleAddInvoiceClick}
          isDarkMode={isDarkMode}
          colors={colors}
        />

        {/* No Results Message */}
        {searchQuery && filteredInvoices.length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Search size={48} color={colors.subtext} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              No invoices match your search.
            </Text>
          </View>
        )}

        {/* Empty State */}
        {!searchQuery && invoices.length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <FileText size={48} color={colors.subtext} style={{ opacity: 0.5 }} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              No invoices yet. Create your first invoice above!
            </Text>
          </View>
        )}

        {/* Invoices List */}
        {filteredInvoices.map((invoice) => (
          <InvoiceCard
            key={invoice.id}
            invoice={invoice}
            isDarkMode={isDarkMode}
            colors={colors}
            onViewInvoice={handleViewInvoice}
            onDeleteInvoice={handleDeleteInvoice}
            onSendInvoice={handleSendInvoice}
            onUpdateStatus={handleUpdateInvoiceStatus}
          />
        ))}
      </ScrollView>
    </View>
  );
}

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

export default Invoices;