import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Search } from 'lucide-react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const CalculatorMenu = ({ 
  onSelectCalculator, 
  isDarkMode, 
  searchQuery = '',
  colors 
}) => {
  const [recentlyUsed, setRecentlyUsed] = useState([]);

  // HVAC Calculator categories
  const calculatorCategories = [
    {
      name: 'Refrigeration',
      calculators: [
        { id: 'refrigerant-pt', name: 'PT Chart', materialIcon: 'thermometer-lines', keywords: 'pressure temperature pt chart refrigerant saturation r410a r22 r134a r32 r454b' },
        { id: 'superheat-subcooling', name: 'Superheat / Subcooling', materialIcon: 'thermometer-chevron-up', keywords: 'superheat subcooling charging diagnostics suction liquid line saturation temperature' },
        { id: 'refrigerant-charge', name: 'Refrigerant Charge', materialIcon: 'gas-cylinder', keywords: 'refrigerant charge weight capacity system pounds ounces' },
        { id: 'temperature-split', name: 'Temperature Split', materialIcon: 'thermometer', keywords: 'temperature split delta t supply return air differential evaporator' },
      ]
    },
    {
      name: 'Load & Sizing',
      calculators: [
        { id: 'btu-calculator', name: 'BTU Calculator', materialIcon: 'fire', keywords: 'btu tonnage load calculation sizing cooling heating capacity manual j' },
        { id: 'cfm-calculator', name: 'CFM Calculator', materialIcon: 'weather-windy', keywords: 'cfm airflow cubic feet minute room sizing ventilation' },
        { id: 'duct-sizing', name: 'Duct Sizing', materialIcon: 'pipe', keywords: 'duct sizing cfm velocity round rectangular equivalent airflow' },
        { id: 'static-pressure', name: 'Static Pressure', materialIcon: 'gauge', keywords: 'static pressure tesp external total inches water column friction' },
      ]
    },
    {
      name: 'Gas & Combustion',
      calculators: [
        { id: 'furnace-sizing', name: 'Furnace Sizing', materialIcon: 'fireplace', keywords: 'furnace sizing btu input output afue efficiency gas heating' },
        { id: 'combustion-air', name: 'Combustion Air', materialIcon: 'fan', keywords: 'combustion air ventilation confined space louver vent gas furnace water heater' },
        { id: 'flue-sizing', name: 'Flue Sizing', materialIcon: 'pipe-valve', keywords: 'flue vent sizing diameter category b-vent pipe exhaust' },
        { id: 'gas-pipe-sizing', name: 'Gas Pipe Sizing', materialIcon: 'pipe-wrench', keywords: 'gas pipe sizing btu demand length pressure drop natural propane' },
        { id: 'temperature-rise', name: 'Temperature Rise', materialIcon: 'thermometer-plus', keywords: 'temperature rise furnace supply return air delta t gas heating' },
      ]
    },
    {
      name: 'Electrical',
      calculators: [
        { id: 'electrical-load', name: 'Equipment Amps', materialIcon: 'flash', keywords: 'electrical load amps watts voltage equipment mca mop fla rla lra' },
        { id: 'capacitor-sizing', name: 'Capacitor Sizing', materialIcon: 'circle-double', keywords: 'capacitor mfd microfarad run start motor compressor fan' },
        { id: 'wire-sizing', name: 'Wire Sizing', materialIcon: 'current-ac', keywords: 'wire sizing gauge awg ampacity conductor breaker disconnect' },
        { id: 'voltage-drop', name: 'Voltage Drop', materialIcon: 'trending-down', keywords: 'voltage drop wire distance circuit' },
      ]
    },
    {
      name: 'Efficiency',
      calculators: [
        { id: 'seer-eer', name: 'SEER / EER', materialIcon: 'leaf', keywords: 'seer eer efficiency rating seasonal energy cooling cop hspf' },
        { id: 'energy-savings', name: 'Energy Savings', materialIcon: 'piggy-bank', keywords: 'energy savings cost comparison upgrade efficiency annual operating' },
        { id: 'heat-pump-balance', name: 'Heat Pump Balance Point', materialIcon: 'scale-balance', keywords: 'heat pump balance point auxiliary emergency heat crossover temperature' },
      ]
    },
    {
      name: 'Utilities',
      calculators: [
        { id: 'unit-conversion', name: 'Unit Conversion', materialIcon: 'swap-horizontal', keywords: 'unit conversion temperature pressure fahrenheit celsius psi bar kpa cfm' },
        { id: 'psychrometrics', name: 'Psychrometrics', materialIcon: 'water-percent', keywords: 'psychrometric humidity wet bulb dry bulb dew point relative humidity enthalpy' },
        { id: 'recovery-time', name: 'Recovery Time', materialIcon: 'timer-outline', keywords: 'recovery time water heater tank gallons btu rise' },
      ]
    }
  ];

  // Category colors
  const categoryColors = {
    'Refrigeration': '#E91E63',
    'Load & Sizing': '#3b82f6',
    'Gas & Combustion': '#f59e0b',
    'Electrical': '#10b981',
    'Efficiency': '#8b5cf6',
    'Utilities': '#64748b'
  };

  // Flatten all calculators for searching and recent
  const allCalculators = calculatorCategories.flatMap(function(category) {
    return category.calculators.map(function(calc) {
      return { ...calc, category: category.name };
    });
  });

  // Load recently used calculators
  useEffect(function() {
    loadRecentlyUsed();
  }, []);

  const loadRecentlyUsed = async function() {
    try {
      const stored = await AsyncStorage.getItem('recentHVACCalculators');
      if (stored) {
        const storedIds = JSON.parse(stored);
        const calculators = storedIds
          .map(function(id) { return allCalculators.find(function(c) { return c.id === id; }); })
          .filter(Boolean);
        setRecentlyUsed(calculators);
      }
    } catch (e) {
      console.error('Error loading recent calculators:', e);
    }
  };

  // Handle calculator selection
  const handleCalculatorPress = async function(id) {
    try {
      const recentIds = recentlyUsed.map(function(c) { return c.id; }).filter(function(cid) { return cid !== id; });
      const newRecent = [id].concat(recentIds).slice(0, 3);
      await AsyncStorage.setItem('recentHVACCalculators', JSON.stringify(newRecent));
      
      const calculators = newRecent
        .map(function(calcId) { return allCalculators.find(function(c) { return c.id === calcId; }); })
        .filter(Boolean);
      setRecentlyUsed(calculators);
      
      if (onSelectCalculator) {
        onSelectCalculator(id);
      }
    } catch (e) {
      console.error('Error saving recent calculator:', e);
      if (onSelectCalculator) {
        onSelectCalculator(id);
      }
    }
  };

  // Filter calculators based on search
  const filteredCategories = searchQuery
    ? calculatorCategories.map(function(category) {
        return {
          ...category,
          calculators: category.calculators.filter(function(calc) {
            return calc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              calc.keywords.toLowerCase().includes(searchQuery.toLowerCase());
          })
        };
      }).filter(function(category) { return category.calculators.length > 0; })
    : calculatorCategories;

  // Render the appropriate icon
  const renderIcon = function(calc, color) {
    return (
      <MaterialCommunityIcons 
        name={calc.materialIcon} 
        size={18} 
        color={color} 
      />
    );
  };

  // Render a single calculator card
  const renderCalculatorCard = function(calc, categoryColor) {
    return (
      <TouchableOpacity
        key={calc.id}
        onPress={function() { handleCalculatorPress(calc.id); }}
        style={[styles.calculatorCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.border
        }]}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: categoryColor + '15' }]}>
          {renderIcon(calc, categoryColor)}
        </View>
        <Text style={[styles.calculatorName, { color: colors.text }]} numberOfLines={2}>
          {calc.name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {!searchQuery && recentlyUsed.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Recently Used
            </Text>
          </View>
          <View style={styles.calculatorGrid}>
            {recentlyUsed.map(function(calc) {
              return renderCalculatorCard(calc, categoryColors[calc.category] || '#6b7280');
            })}
          </View>
        </View>
      )}

      {filteredCategories.map(function(category) {
        return (
          <View key={category.name} style={styles.section}>
            <View style={styles.categoryHeader}>
              <View style={[styles.categoryIndicator, { backgroundColor: categoryColors[category.name] || '#6b7280' }]} />
              <Text style={[styles.categoryTitle, { color: colors.text }]}>
                {category.name}
              </Text>
            </View>
            <View style={styles.calculatorGrid}>
              {category.calculators.map(function(calc) {
                return renderCalculatorCard(calc, categoryColors[category.name] || '#6b7280');
              })}
            </View>
          </View>
        );
      })}

      {searchQuery && filteredCategories.length === 0 && (
        <View style={[styles.emptyState, { 
          backgroundColor: colors.cardBg,
          borderColor: colors.border 
        }]}>
          <Search size={40} color={colors.subtext} />
          <Text style={[styles.emptyText, { color: colors.subtext }]}>
            No calculators match your search.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingLeft: 4,
  },
  categoryIndicator: {
    width: 3,
    height: 16,
    borderRadius: 2,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  calculatorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  calculatorCard: {
    width: '31%',
    borderWidth: 1,
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
    gap: 4,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calculatorName: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 13,
  },
  emptyState: {
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
  },
});

export default CalculatorMenu;
