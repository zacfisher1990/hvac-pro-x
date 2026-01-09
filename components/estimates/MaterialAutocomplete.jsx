import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet,
  ScrollView
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Plus } from 'lucide-react-native';
import { COMMON_ELECTRICAL_MATERIALS } from './commonMaterials';

const MaterialAutocomplete = ({ 
  savedMaterials = [], 
  onAdd, 
  isDarkMode,
  colors 
}) => {
  const [newMaterial, setNewMaterial] = useState({ name: '', quantity: '1', cost: '' });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredMaterials, setFilteredMaterials] = useState([]);
  const [isFocused, setIsFocused] = useState(false);

  // Filter materials based on input
  useEffect(() => {
    if (newMaterial.name.trim().length > 0 && isFocused) {
      const searchTerm = newMaterial.name.toLowerCase();
      
      // Filter saved materials (these have prices)
      const savedFiltered = savedMaterials.filter(material =>
        material.name.toLowerCase().includes(searchTerm)
      );
      
      // Filter common materials
      const commonFiltered = COMMON_ELECTRICAL_MATERIALS
        .filter(name => name.toLowerCase().includes(searchTerm))
        .map(name => {
          const existing = savedMaterials.find(m => m.name === name);
          return existing || { name, cost: 0, isCommon: true };
        })
        .filter(mat => {
          return !savedFiltered.some(saved => saved.name === mat.name);
        });
      
      // Combine: saved materials first, then common materials
      const combined = [...savedFiltered, ...commonFiltered].slice(0, 8);
      
      setFilteredMaterials(combined);
      setShowSuggestions(combined.length > 0);
    } else {
      setFilteredMaterials([]);
      setShowSuggestions(false);
    }
  }, [newMaterial.name, savedMaterials, isFocused]);

  const handleSelectMaterial = (material) => {
    setNewMaterial({ 
      name: material.name, 
      quantity: '1',
      cost: material.cost > 0 ? material.cost.toString() : ''
    });
    setShowSuggestions(false);
  };

  const handleAdd = () => {
    if (newMaterial.name && newMaterial.quantity && newMaterial.cost) {
      onAdd(newMaterial);
      setNewMaterial({ name: '', quantity: '1', cost: '' });
      setShowSuggestions(false);
    }
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow tap to register
    setTimeout(() => {
      setIsFocused(false);
      setShowSuggestions(false);
    }, 200);
  };

  const isValid = newMaterial.name && newMaterial.quantity && newMaterial.cost;

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        {/* Material Name Input with Dropdown */}
        <View style={styles.nameInputContainer}>
          <TextInput
            placeholder="Material name"
            placeholderTextColor={colors.subtext}
            value={newMaterial.name}
            onChangeText={(text) => setNewMaterial({ ...newMaterial, name: text })}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            style={[
              styles.nameInput, 
              { 
                backgroundColor: colors.cardBg,
                borderColor: showSuggestions ? '#3b82f6' : colors.border,
                color: colors.text 
              }
            ]}
          />
          
          {/* Inline Suggestions Dropdown */}
          {showSuggestions && (
            <View style={[
              styles.suggestionsDropdown, 
              { 
                backgroundColor: colors.cardBg,
                borderColor: colors.border,
                shadowColor: isDarkMode ? '#000' : '#000',
              }
            ]}>
              <ScrollView 
                style={styles.suggestionsList}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled={true}
              >
                {filteredMaterials.map((material, idx) => (
                  <TouchableOpacity
                    key={material.id || material.name || idx}
                    onPress={() => handleSelectMaterial(material)}
                    style={[
                      styles.suggestionItem,
                      { backgroundColor: colors.cardBg },
                      idx < filteredMaterials.length - 1 && { 
                        borderBottomWidth: 1, 
                        borderBottomColor: colors.border 
                      }
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text 
                      style={[styles.suggestionName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {material.name}
                    </Text>
                    <Text style={[
                      styles.suggestionCost, 
                      { color: material.cost > 0 ? '#10b981' : colors.subtext }
                    ]}>
                      {material.cost > 0 
                        ? `$${parseFloat(material.cost).toFixed(2)}` 
                        : 'Set price'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Cost Input */}
        <TextInput
          placeholder="Cost"
          placeholderTextColor={colors.subtext}
          value={newMaterial.cost}
          onChangeText={(text) => setNewMaterial({ ...newMaterial, cost: text })}
          keyboardType="decimal-pad"
          style={[
            styles.costInput, 
            { 
              backgroundColor: colors.cardBg,
              borderColor: colors.border,
              color: colors.text 
            }
          ]}
        />

        {/* Quantity Input */}
        <TextInput
          placeholder="Qty"
          placeholderTextColor={colors.subtext}
          value={newMaterial.quantity}
          onChangeText={(text) => setNewMaterial({ ...newMaterial, quantity: text })}
          keyboardType="number-pad"
          style={[
            styles.qtyInput, 
            { 
              backgroundColor: colors.cardBg,
              borderColor: colors.border,
              color: colors.text 
            }
          ]}
        />

        {/* Add Button */}
        <TouchableOpacity
          onPress={handleAdd}
          disabled={!isValid}
          style={[
            styles.addButton,
            { backgroundColor: isValid ? '#10b981' : colors.border }
          ]}
          activeOpacity={0.7}
        >
          <Plus size={16} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // No special positioning needed at container level
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameInputContainer: {
    flex: 1,
    position: 'relative',
    zIndex: 1000,
  },
  nameInput: {
    height: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 15,
  },
  costInput: {
    width: 70,
    height: 48,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 15,
    textAlign: 'center',
  },
  qtyInput: {
    width: 50,
    height: 48,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 15,
    textAlign: 'center',
  },
  addButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  // Inline dropdown styles (not modal)
  suggestionsDropdown: {
    position: 'absolute',
    top: '100%', // Position directly below the input
    left: 0,
    right: 0,
    marginTop: 4,
    borderWidth: 1,
    borderRadius: 8,
    maxHeight: 200,
    overflow: 'hidden',
    // Shadow for iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    // Elevation for Android
    elevation: 8,
    zIndex: 1001,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  suggestionName: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  suggestionCost: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default MaterialAutocomplete;