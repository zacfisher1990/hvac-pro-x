import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet 
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Trash2 } from 'lucide-react-native';
import LineItemAutocomplete from './LineItemAutocomplete';
import { getNextInvoiceNumber } from './invoicesService';
import { Picker } from '@react-native-picker/picker';

// Minimum touch target size (Apple recommends 44x44)
const TOUCH_TARGET_SIZE = 44;
const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

const InvoiceForm = ({ 
  isDarkMode, 
  editingInvoice,
  onSave,
  onCancel,
  jobs = [],
  estimates = [],
  colors: providedColors
}) => {
  const [formData, setFormData] = useState({
    invoiceNumber: editingInvoice?.invoiceNumber || '',
    client: editingInvoice?.client || '',
    clientEmail: editingInvoice?.clientEmail || '',
    date: editingInvoice?.date || new Date().toISOString().split('T')[0],
    dueDate: editingInvoice?.dueDate || '',
    lineItems: editingInvoice?.lineItems || [],
    notes: editingInvoice?.notes || '',
    status: editingInvoice?.status || 'Pending',
    jobId: editingInvoice?.jobId || null 
  });
  const [savedLineItems, setSavedLineItems] = useState([]);

  const colors = providedColors || {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#1a1a1a' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#111827',
    subtext: isDarkMode ? '#999999' : '#6b7280',
    border: isDarkMode ? '#2a2a2a' : '#e5e7eb',
    inputBg: isDarkMode ? '#000000' : '#ffffff',
  };

  // Update form when editing invoice changes
  useEffect(() => {
    if (editingInvoice) {
      setFormData({
        invoiceNumber: editingInvoice.invoiceNumber || '',
        client: editingInvoice.client || '',
        clientEmail: editingInvoice.clientEmail || '',
        date: editingInvoice.date || new Date().toISOString().split('T')[0],
        dueDate: editingInvoice.dueDate || '',
        lineItems: editingInvoice.lineItems || [],
        notes: editingInvoice.notes || '',
        status: editingInvoice.status || 'Pending',
        jobId: editingInvoice.jobId || null
      });
    }
  }, [editingInvoice]);

  // Generate next invoice number
  useEffect(() => {
    const generateInvoiceNumber = async () => {
      if (!editingInvoice && !formData.invoiceNumber) {
        try {
          const nextNumber = await getNextInvoiceNumber();
          setFormData(prev => ({ ...prev, invoiceNumber: nextNumber }));
        } catch (error) {
          console.error('Error generating invoice number:', error);
          const fallbackNumber = `INV-${String(Date.now()).slice(-6)}`;
          setFormData(prev => ({ ...prev, invoiceNumber: fallbackNumber }));
        }
      }
    };
    
    generateInvoiceNumber();
  }, [editingInvoice, formData.invoiceNumber]);

  const calculateTotal = (lineItems) => {
    return lineItems.reduce((sum, item) => {
      const quantity = parseFloat(item.quantity) || 0;
      const rate = parseFloat(item.rate) || 0;
      return sum + (quantity * rate);
    }, 0);
  };

  const addLineItem = (newItem) => {
    setFormData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { ...newItem }]
    }));
  };

  const removeLineItem = (index) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems.filter((_, i) => i !== index)
    }));
  };

  const handleSave = () => {
    if (formData.invoiceNumber && formData.client && formData.lineItems.length > 0) {
      const total = calculateTotal(formData.lineItems);
      
      const invoiceData = {
        ...formData,
        amount: total,
        subtotal: total, 
        total: total  
      };

      onSave(invoiceData);
    }
  };

  const loadFromEstimate = (estimateId) => {
    const estimate = estimates.find(e => e.id === estimateId);
    if (!estimate) return;

    const lineItems = [];
    
    // Add labor if exists
    if (estimate.laborHours && estimate.laborRate) {
      lineItems.push({
        description: `Labor: ${estimate.laborHours}h @ $${estimate.laborRate}/hr`,
        quantity: 1,
        rate: estimate.laborHours * estimate.laborRate
      });
    }
    
    // Add materials
    if (estimate.materials) {
      estimate.materials.forEach(mat => {
        lineItems.push({
          description: mat.name,
          quantity: mat.quantity || 1,
          rate: parseFloat(mat.cost) || 0
        });
      });
    }
    
    // Add additional items
    if (estimate.additionalItems) {
      estimate.additionalItems.forEach(item => {
        lineItems.push({
          description: item.description,
          quantity: 1,
          rate: parseFloat(item.amount) || 0
        });
      });
    }

    setFormData(prev => ({
      ...prev,
      lineItems: lineItems,
      notes: `Based on estimate: ${estimate.name}`
    }));
  };

  const handleJobSelect = (jobId) => {
    setFormData(prev => ({ ...prev, jobId: jobId || null }));
    
    if (jobId && !formData.client) {
      const selectedJob = jobs.find(j => j.id === jobId);
      if (selectedJob) {
        setFormData(prev => ({
          ...prev,
          jobId: jobId,
          client: selectedJob.client
        }));
      }
    }
  };

  const currentTotal = calculateTotal(formData.lineItems);
  const isValid = formData.invoiceNumber && formData.client && formData.lineItems.length > 0;

  return (
    <View>
      {/* Invoice Number and Client */}
      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={[styles.label, { color: colors.text }]}>
            Invoice Number <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            placeholder="INV-001"
            placeholderTextColor={colors.subtext}
            value={formData.invoiceNumber}
            onChangeText={(text) => setFormData({ ...formData, invoiceNumber: text })}
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
          />
        </View>

        <View style={styles.halfField}>
          <Text style={[styles.label, { color: colors.text }]}>
            Client Name <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            placeholder="Client name"
            placeholderTextColor={colors.subtext}
            value={formData.client}
            onChangeText={(text) => setFormData({ ...formData, client: text })}
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
          />
        </View>
      </View>

      {/* Client Email */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>Client Email</Text>
        <TextInput
          placeholder="client@example.com"
          placeholderTextColor={colors.subtext}
          value={formData.clientEmail}
          onChangeText={(text) => setFormData({ ...formData, clientEmail: text })}
          keyboardType="email-address"
          autoCapitalize="none"
          style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
        />
      </View>

      {/* Date and Due Date */}
      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={[styles.label, { color: colors.text }]}>
            Invoice Date <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.subtext}
            value={formData.date}
            onChangeText={(text) => setFormData({ ...formData, date: text })}
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
          />
        </View>

        <View style={styles.halfField}>
          <Text style={[styles.label, { color: colors.text }]}>Due Date</Text>
          <TextInput
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.subtext}
            value={formData.dueDate}
            onChangeText={(text) => setFormData({ ...formData, dueDate: text })}
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
          />
        </View>
      </View>

      {/* Load from Estimate - Simple Text Button */}
      {estimates.length > 0 && (
        <View style={styles.fieldContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Load from Estimate</Text>
          <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
            {estimates.map(est => (
              <TouchableOpacity
                key={est.id}
                onPress={() => loadFromEstimate(est.id)}
                style={[styles.estimateOption, { borderBottomColor: colors.border }]}
                activeOpacity={0.6}
              >
                <Text style={[styles.estimateText, { color: colors.text }]}>
                  {est.name} - ${est.total?.toFixed(2) || '0.00'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Link to Job - Simple Selection */}
      {jobs.length > 0 && (
        <View style={styles.fieldContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Link to Job</Text>
          <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
            <TouchableOpacity
              onPress={() => handleJobSelect(null)}
              style={[
                styles.jobOption, 
                { borderBottomColor: colors.border },
                !formData.jobId && styles.selectedOption
              ]}
              activeOpacity={0.6}
            >
              <Text style={[styles.jobText, { color: colors.text }]}>
                None - Standalone invoice
              </Text>
            </TouchableOpacity>
            {jobs.slice(0, 5).map(job => (
              <TouchableOpacity
                key={job.id}
                onPress={() => handleJobSelect(job.id)}
                style={[
                  styles.jobOption, 
                  { borderBottomColor: colors.border },
                  formData.jobId === job.id && styles.selectedOption
                ]}
                activeOpacity={0.6}
              >
                <Text style={[styles.jobText, { color: colors.text }]}>
                  {job.title || job.name} - {job.client}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {formData.jobId && (
            <Text style={styles.linkedText}>✓ Invoice will be linked to this job</Text>
          )}
        </View>
      )}

      {/* Line Items Section */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>
          Line Items <Text style={styles.required}>*</Text>
        </Text>

        {/* Existing Line Items */}
        {formData.lineItems.length > 0 && (
          <View style={styles.itemsList}>
            {formData.lineItems.map((item, idx) => {
              const quantity = parseFloat(item.quantity) || 1;
              const rate = parseFloat(item.rate) || 0;
              const lineTotal = quantity * rate;

              return (
                <View 
                  key={idx} 
                  style={[styles.itemRow, { backgroundColor: colors.bg, borderColor: colors.border }]}
                >
                  <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
                    {item.description} {quantity > 1 ? `x${quantity}` : ''}
                  </Text>
                  <View style={styles.itemActions}>
                    <Text style={[styles.itemCost, { color: colors.text }]}>
                      ${lineTotal.toFixed(2)}
                    </Text>
                    <TouchableOpacity
                      onPress={() => removeLineItem(idx)}
                      style={styles.deleteItemButton}
                      activeOpacity={0.6}
                      hitSlop={HIT_SLOP}
                    >
                      <Trash2 size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Add New Line Item */}
        <LineItemAutocomplete
          savedLineItems={savedLineItems}
          onAdd={addLineItem}
          isDarkMode={isDarkMode}
          colors={colors}
        />
      </View>

      {/* Notes */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>Notes</Text>
        <TextInput
          placeholder="Additional notes or payment terms..."
          placeholderTextColor={colors.subtext}
          value={formData.notes}
          onChangeText={(text) => setFormData({ ...formData, notes: text })}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          style={[
            styles.input, 
            styles.textArea,
            { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }
          ]}
        />
      </View>

      {/* Total Display */}
      <View style={[styles.totalContainer, { backgroundColor: colors.bg }]}>
        <Text style={[styles.totalLabel, { color: colors.subtext }]}>
          Total Amount
        </Text>
        <Text style={styles.totalValue}>
          ${currentTotal.toFixed(2)}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          onPress={handleSave}
          disabled={!isValid}
          style={[
            styles.saveButton,
            { backgroundColor: isValid ? '#2563eb' : colors.border }
          ]}
          activeOpacity={0.6}
        >
          <Text style={styles.saveButtonText}>
            {editingInvoice ? 'Save Changes' : 'Create Invoice'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onCancel}
          style={[styles.cancelButton, { borderColor: colors.border }]}
          activeOpacity={0.6}
        >
          <Text style={[styles.cancelButtonText, { color: colors.text }]}>
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  fieldContainer: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  required: {
    color: '#ef4444',
  },
  input: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 15,
    minHeight: 48,
  },
  textArea: {
    minHeight: 80,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  halfField: {
    flex: 1,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    maxHeight: 200,
  },
  estimateOption: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    minHeight: 48,
    justifyContent: 'center',
  },
  estimateText: {
    fontSize: 15,
  },
  jobOption: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    minHeight: 48,
    justifyContent: 'center',
  },
  selectedOption: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  jobText: {
    fontSize: 15,
  },
  linkedText: {
    marginTop: 6,
    fontSize: 13,
    color: '#10b981',
    fontWeight: '500',
  },
  itemsList: {
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
    minHeight: 52,
  },
  itemName: {
    fontSize: 14,
    flex: 1,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemCost: {
    fontSize: 14,
    fontWeight: '600',
  },
  deleteItemButton: {
    padding: 10,
    minWidth: TOUCH_TARGET_SIZE,
    minHeight: TOUCH_TARGET_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  totalValue: {
    color: '#10b981',
    fontSize: 22,
    fontWeight: '700',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default InvoiceForm;