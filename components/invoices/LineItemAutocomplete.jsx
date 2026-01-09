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
import { COMMON_INVOICE_LINE_ITEMS } from './commonLineItems';

const LineItemAutocomplete = ({ 
  savedLineItems = [], 
  onAdd, 
  isDarkMode,
  colors 
}) => {
  const [newLineItem, setNewLineItem] = useState({ description: '', quantity: '1', rate: '' });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredItems, setFilteredItems] = useState([]);
  const [isFocused, setIsFocused] = useState(false);

  // Filter line items based on input
  useEffect(() => {
    if (newLineItem.description.trim().length > 0 && isFocused) {
      const searchTerm = newLineItem.description.toLowerCase();
      
      // Filter saved line items (these have rates)
      const savedFiltered = savedLineItems.filter(item =>
        item.description.toLowerCase().includes(searchTerm)
      );
      
      // Filter common line items
      const commonFiltered = COMMON_INVOICE_LINE_ITEMS
        .filter(desc => desc.toLowerCase().includes(searchTerm))
        .map(description => {
          const existing = savedLineItems.find(item => item.description === description);
          return existing || { description, defaultRate: 0, isCommon: true };
        })
        .filter(item => {
          return !savedFiltered.some(saved => saved.description === item.description);
        });
      
      // Combine: saved items first, then common items
      const combined = [...savedFiltered, ...commonFiltered].slice(0, 8);
      
      setFilteredItems(combined);
      setShowSuggestions(combined.length > 0);
    } else {
      setFilteredItems([]);
      setShowSuggestions(false);
    }
  }, [newLineItem.description, savedLineItems, isFocused]);

  const handleSelectItem = (item) => {
    const rate = item.defaultRate || item.rate || 0;
    setNewLineItem({ 
      description: item.description, 
      quantity: '1',
      rate: rate > 0 ? rate.toString() : ''
    });
    setShowSuggestions(false);
  };

  const handleAdd = () => {
    if (newLineItem.description && newLineItem.quantity && newLineItem.rate) {
      onAdd(newLineItem);
      setNewLineItem({ description: '', quantity: '1', rate: '' });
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

  const isValid = newLineItem.description && newLineItem.quantity && newLineItem.rate;

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        {/* Description Input with Dropdown */}
        <View style={styles.descriptionInputContainer}>
          <TextInput
            placeholder="Description"
            placeholderTextColor={colors.subtext}
            value={newLineItem.description}
            onChangeText={(text) => setNewLineItem({ ...newLineItem, description: text })}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            style={[
              styles.descriptionInput, 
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
                {filteredItems.map((item, idx) => {
                  const rate = item.defaultRate || item.rate || 0;
                  return (
                    <TouchableOpacity
                      key={item.id || item.description || idx}
                      onPress={() => handleSelectItem(item)}
                      style={[
                        styles.suggestionItem,
                        { backgroundColor: colors.cardBg },
                        idx < filteredItems.length - 1 && { 
                          borderBottomWidth: 1, 
                          borderBottomColor: colors.border 
                        }
                      ]}
                      activeOpacity={0.7}
                    >
                      <Text 
                        style={[styles.suggestionDescription, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {item.description}
                      </Text>
                      <Text style={[
                        styles.suggestionRate, 
                        { color: rate > 0 ? '#10b981' : colors.subtext }
                      ]}>
                        {rate > 0 ? `$${parseFloat(rate).toFixed(2)}` : 'Set rate'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Rate Input */}
        <TextInput
          placeholder="Rate"
          placeholderTextColor={colors.subtext}
          value={newLineItem.rate}
          onChangeText={(text) => setNewLineItem({ ...newLineItem, rate: text })}
          keyboardType="decimal-pad"
          style={[
            styles.rateInput, 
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
          value={newLineItem.quantity}
          onChangeText={(text) => setNewLineItem({ ...newLineItem, quantity: text })}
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
  descriptionInputContainer: {
    flex: 1,
    position: 'relative',
    zIndex: 1000,
  },
  descriptionInput: {
    height: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 15,
  },
  rateInput: {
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
  suggestionDescription: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  suggestionRate: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default LineItemAutocomplete;