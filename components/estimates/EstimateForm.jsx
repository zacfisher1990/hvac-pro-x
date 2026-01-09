import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet 
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Plus, Trash2 } from 'lucide-react-native';
import MaterialAutocomplete from './MaterialAutocomplete';
import PhotoUploader from '../jobs/PhotoUploader';
import { getUserMaterials, saveMaterial, initializeCommonMaterials } from './materialsService';

// Minimum touch target size (Apple recommends 44x44)
const TOUCH_TARGET_SIZE = 44;
const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

// Additional Item Input Component
const AdditionalItemInput = ({ onAdd, isDarkMode, colors }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [showInputs, setShowInputs] = useState(false);

  const handleAdd = () => {
    if (description && amount) {
      onAdd(description, amount);
      setDescription('');
      setAmount('');
      setShowInputs(false);
    }
  };

  const isValid = description && amount;

  if (!showInputs) {
    return (
      <TouchableOpacity
        onPress={() => setShowInputs(true)}
        style={[styles.addItemButton, { borderColor: colors.border }]}
        activeOpacity={0.6}
      >
        <Plus size={18} color="#2563eb" />
        <Text style={styles.addItemButtonText}>Add Item</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.addItemContainer, { backgroundColor: colors.bg, borderColor: colors.border }]}>
      <TextInput
        placeholder="Description (e.g., Service Call)"
        placeholderTextColor={colors.subtext}
        value={description}
        onChangeText={setDescription}
        style={[
          styles.input, 
          { 
            backgroundColor: colors.inputBg, 
            borderColor: colors.border, 
            color: colors.text,
            marginBottom: 8 
          }
        ]}
      />
      <View style={styles.addItemRow}>
        <TextInput
          placeholder="Amount"
          placeholderTextColor={colors.subtext}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          style={[
            styles.input, 
            styles.amountInput,
            { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }
          ]}
        />
        <TouchableOpacity
          onPress={handleAdd}
          disabled={!isValid}
          style={[
            styles.smallButton,
            { backgroundColor: isValid ? '#2563eb' : colors.border }
          ]}
          activeOpacity={0.6}
        >
          <Text style={styles.smallButtonText}>Add</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            setDescription('');
            setAmount('');
            setShowInputs(false);
          }}
          style={[styles.smallButton, styles.cancelButton, { borderColor: colors.border }]}
          activeOpacity={0.6}
        >
          <Text style={[styles.cancelButtonText, { color: colors.text }]}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const EstimateForm = ({ 
  isDarkMode, 
  editingEstimate,
  onSave,
  onCancel,
  colors: providedColors
}) => {
  const [formData, setFormData] = useState({
    name: editingEstimate?.name || '',
    laborHours: editingEstimate?.laborHours?.toString() || '',
    laborRate: editingEstimate?.laborRate?.toString() || '',
    materials: editingEstimate?.materials || [],
    additionalItems: editingEstimate?.additionalItems || [],
    photos: editingEstimate?.photos || [],
    jobId: editingEstimate?.jobId || null
  });
  const [savedMaterials, setSavedMaterials] = useState([]);

  const colors = providedColors || {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#1a1a1a' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#111827',
    subtext: isDarkMode ? '#999999' : '#6b7280',
    border: isDarkMode ? '#2a2a2a' : '#e5e7eb',
    inputBg: isDarkMode ? '#000000' : '#ffffff',
  };

  // Update form when editing estimate changes
  useEffect(() => {
    if (editingEstimate) {
      setFormData({
        name: editingEstimate.name || '',
        laborHours: editingEstimate.laborHours?.toString() || '',
        laborRate: editingEstimate.laborRate?.toString() || '',
        materials: [...(editingEstimate.materials || [])],
        additionalItems: [...(editingEstimate.additionalItems || [])],
        photos: [...(editingEstimate.photos || [])],
        jobId: editingEstimate.jobId || null
      });
    }
  }, [editingEstimate]);

  useEffect(() => {
    const loadMaterials = async () => {
      try {
        await initializeCommonMaterials();
        const materials = await getUserMaterials();
        console.log('Loaded materials:', materials.length);
        setSavedMaterials(materials);
      } catch (error) {
        console.error('Error loading saved materials:', error);
      }
    };
    
    loadMaterials();
  }, []);

  const calculateTotal = (laborHours, laborRate, materials, additionalItems) => {
    const labor = (parseFloat(laborHours) || 0) * (parseFloat(laborRate) || 0);
    const materialsCost = materials.reduce((sum, m) => {
      const quantity = parseFloat(m.quantity) || 1;
      const cost = parseFloat(m.cost) || 0;
      return sum + (quantity * cost);
    }, 0);
    const additionalCost = additionalItems.reduce((sum, item) => {
      return sum + (parseFloat(item.amount) || 0);
    }, 0);
    return labor + materialsCost + additionalCost;
  };

  const currentTotal = calculateTotal(
    formData.laborHours, 
    formData.laborRate, 
    formData.materials, 
    formData.additionalItems
  );

  const addMaterial = async (material) => {
    setFormData(prev => ({
      ...prev,
      materials: [...prev.materials, { ...material }]
    }));
    
    try {
      await saveMaterial(material);
      const materials = await getUserMaterials();
      setSavedMaterials(materials);
    } catch (error) {
      console.error('Error saving material:', error);
    }
  };

  const removeMaterial = (index) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.filter((_, i) => i !== index)
    }));
  };

  const addAdditionalItem = (description, amount) => {
    if (description && amount) {
      setFormData(prev => ({
        ...prev,
        additionalItems: [...prev.additionalItems, { description, amount: parseFloat(amount) }]
      }));
    }
  };

  const removeAdditionalItem = (index) => {
    setFormData(prev => ({
      ...prev,
      additionalItems: prev.additionalItems.filter((_, i) => i !== index)
    }));
  };

  const handleSave = () => {
    if (formData.name) {
      const total = calculateTotal(
        formData.laborHours, 
        formData.laborRate, 
        formData.materials, 
        formData.additionalItems
      );
      
      const estimateData = {
        name: formData.name,
        laborHours: parseFloat(formData.laborHours) || 0,
        laborRate: parseFloat(formData.laborRate) || 0,
        materials: formData.materials,
        additionalItems: formData.additionalItems,
        photos: formData.photos,
        total: total,
        jobId: formData.jobId || null
      };

      onSave(estimateData);
    }
  };

  const isValid = formData.name.trim().length > 0;

  return (
    <View>
      {/* Estimate Name */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>
          Estimate Name <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          placeholder="Enter estimate name"
          placeholderTextColor={colors.subtext}
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          style={[
            styles.input, 
            { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }
          ]}
        />
      </View>

      {/* Labor Hours and Rate */}
      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={[styles.label, { color: colors.text }]}>Labor Hours</Text>
          <TextInput
            placeholder="0"
            placeholderTextColor={colors.subtext}
            value={formData.laborHours}
            onChangeText={(text) => setFormData({ ...formData, laborHours: text })}
            keyboardType="decimal-pad"
            style={[
              styles.input, 
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }
            ]}
          />
        </View>

        <View style={styles.halfField}>
          <Text style={[styles.label, { color: colors.text }]}>Rate/Hour ($)</Text>
          <TextInput
            placeholder="0.00"
            placeholderTextColor={colors.subtext}
            value={formData.laborRate}
            onChangeText={(text) => setFormData({ ...formData, laborRate: text })}
            keyboardType="decimal-pad"
            style={[
              styles.input, 
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }
            ]}
          />
        </View>
      </View>

      {/* Materials Section */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>Materials</Text>
        
        {/* Existing Materials */}
        {formData.materials.length > 0 && (
          <View style={styles.itemsList}>
            {formData.materials.map((mat, idx) => {
              const quantity = parseFloat(mat.quantity) || 1;
              const cost = parseFloat(mat.cost) || 0;
              const totalCost = quantity * cost;
              
              return (
                <View 
                  key={idx} 
                  style={[styles.itemRow, { backgroundColor: colors.bg, borderColor: colors.border }]}
                >
                  <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
                    {mat.name} {quantity > 1 ? `x${quantity}` : ''}
                  </Text>
                  <View style={styles.itemActions}>
                    <Text style={[styles.itemCost, { color: colors.text }]}>
                      ${totalCost.toFixed(2)}
                    </Text>
                    <TouchableOpacity
                      onPress={() => removeMaterial(idx)}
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

        {/* Add New Material */}
        <MaterialAutocomplete
          savedMaterials={savedMaterials}
          onAdd={addMaterial}
          isDarkMode={isDarkMode}
          colors={colors}
        />
      </View>

      {/* Additional Items Section */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>Additional Items</Text>
        <Text style={[styles.helperText, { color: colors.subtext }]}>
          Service fees, trip charges, permits, etc.
        </Text>

        {/* Existing Additional Items */}
        {formData.additionalItems.length > 0 && (
          <View style={styles.itemsList}>
            {formData.additionalItems.map((item, idx) => (
              <View 
                key={idx} 
                style={[styles.itemRow, { backgroundColor: colors.bg, borderColor: colors.border }]}
              >
                <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
                  {item.description}
                </Text>
                <View style={styles.itemActions}>
                  <Text style={[styles.itemCost, { color: colors.text }]}>
                    ${parseFloat(item.amount).toFixed(2)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => removeAdditionalItem(idx)}
                    style={styles.deleteItemButton}
                    activeOpacity={0.6}
                    hitSlop={HIT_SLOP}
                  >
                    <Trash2 size={18} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Add New Additional Item */}
        <AdditionalItemInput
          onAdd={addAdditionalItem}
          isDarkMode={isDarkMode}
          colors={colors}
        />
      </View>

      {/* Photo Upload Section */}
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.text }]}>Site Photos</Text>
        <Text style={[styles.helperText, { color: colors.subtext }]}>
          Add photos to help justify your estimate
        </Text>
        <PhotoUploader
          photos={formData.photos}
          onPhotosChange={(newPhotos) => {
            setFormData(prev => ({...prev, photos: newPhotos}))
          }}
          maxPhotos={10}
          isDarkMode={isDarkMode}
          colors={colors}
        />
      </View>

      {/* Total Display */}
      <View style={[styles.totalContainer, { backgroundColor: colors.bg }]}>
        <Text style={[styles.totalLabel, { color: colors.subtext }]}>
          Total Estimate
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
            {editingEstimate ? 'Save Changes' : 'Add Estimate'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onCancel}
          style={[styles.cancelMainButton, { borderColor: colors.border }]}
          activeOpacity={0.6}
        >
          <Text style={[styles.cancelMainButtonText, { color: colors.text }]}>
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
  helperText: {
    fontSize: 12,
    marginTop: -4,
    marginBottom: 8,
  },
  input: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 15,
    minHeight: 48,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  halfField: {
    flex: 1,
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
  addItemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    minHeight: 48,
  },
  addItemButtonText: {
    color: '#2563eb',
    fontSize: 15,
    fontWeight: '600',
  },
  addItemContainer: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  addItemRow: {
    flexDirection: 'row',
    gap: 8,
  },
  amountInput: {
    flex: 1,
  },
  smallButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 48,
  },
  smallButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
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
  cancelMainButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  cancelMainButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EstimateForm;