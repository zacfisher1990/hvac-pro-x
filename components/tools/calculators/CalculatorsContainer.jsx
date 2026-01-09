import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { getColors } from '../../../constants/theme';
import { useApp } from '../../../contexts/AppContext';

// Import HVAC calculator components
import RefrigerantPTChart from './RefrigerantPTChart';
import SuperheatSubcoolingCalculator from './SuperheatSubcoolingCalculator';
import BTUCalculator from './BTUCalculator';
import DuctSizingCalculator from './DuctSizingCalculator';
import UnitConversionCalculator from './UnitConversionCalculator';
import VoltageDropCalculator from './VoltageDropCalculator';

/**
 * CalculatorsContainer
 * 
 * Displays individual calculator components for HVAC Pro X.
 * The header is managed by _layout.jsx via AppContext.
 */

// Map calculator IDs to their titles
const calculatorTitles = {
  // Refrigeration
  'refrigerant-pt': 'PT Chart',
  'superheat-subcooling': 'Superheat / Subcooling',
  'refrigerant-charge': 'Refrigerant Charge',
  'temperature-split': 'Temperature Split',
  
  // Load & Sizing
  'btu-calculator': 'BTU Calculator',
  'cfm-calculator': 'CFM Calculator',
  'duct-sizing': 'Duct Sizing',
  'static-pressure': 'Static Pressure',
  
  // Gas & Combustion
  'furnace-sizing': 'Furnace Sizing',
  'combustion-air': 'Combustion Air',
  'flue-sizing': 'Flue Sizing',
  'gas-pipe-sizing': 'Gas Pipe Sizing',
  'temperature-rise': 'Temperature Rise',
  
  // Electrical
  'electrical-load': 'Equipment Amps',
  'capacitor-sizing': 'Capacitor Sizing',
  'wire-sizing': 'Wire Sizing',
  'voltage-drop': 'Voltage Drop',
  
  // Efficiency
  'seer-eer': 'SEER / EER Calculator',
  'energy-savings': 'Energy Savings',
  'heat-pump-balance': 'Heat Pump Balance Point',
  
  // Utilities
  'unit-conversion': 'Unit Conversion',
  'psychrometrics': 'Psychrometrics',
  'recovery-time': 'Recovery Time',
};

const CalculatorsContainer = ({ 
  isDarkMode = false, 
  initialCalculator = null,
  onBack 
}) => {
  const [activeCalculator, setActiveCalculator] = useState(initialCalculator);
  const colors = getColors(isDarkMode);
  const { setCurrentCalculator, handleScroll } = useApp();

  // Update active calculator if initialCalculator changes
  useEffect(() => {
    if (initialCalculator) {
      setActiveCalculator(initialCalculator);
      // Update the header via context
      setCurrentCalculator({
        id: initialCalculator,
        title: calculatorTitles[initialCalculator] || 'Calculator'
      });
    }
  }, [initialCalculator, setCurrentCalculator]);

  // Clean up when component unmounts
  useEffect(() => {
    return () => {
      setCurrentCalculator(null);
    };
  }, [setCurrentCalculator]);

  const renderCalculator = () => {
    switch (activeCalculator) {
      // Refrigeration
      case 'refrigerant-pt':
        return <RefrigerantPTChart isDarkMode={isDarkMode} />;
      case 'superheat-subcooling':
        return <SuperheatSubcoolingCalculator isDarkMode={isDarkMode} />;
      
      // Load & Sizing
      case 'btu-calculator':
        return <BTUCalculator isDarkMode={isDarkMode} />;
      case 'duct-sizing':
        return <DuctSizingCalculator isDarkMode={isDarkMode} />;
      
      // Electrical (keeping useful ones from electrician app)
      case 'voltage-drop':
        return <VoltageDropCalculator isDarkMode={isDarkMode} />;
      
      // Utilities
      case 'unit-conversion':
        return <UnitConversionCalculator isDarkMode={isDarkMode} />;
      
      // Placeholder for calculators not yet built
      default:
        return (
          <View style={[styles.placeholder, { backgroundColor: colors.cardBg }]}>
            <Text style={[styles.placeholderTitle, { color: colors.text }]}>
              {calculatorTitles[activeCalculator] || 'Calculator'}
            </Text>
            <Text style={[styles.placeholderText, { color: colors.subtext }]}>
              Coming soon! This calculator is being built.
            </Text>
          </View>
        );
    }
  };

  if (!activeCalculator) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Calculator Content - No header here, it's in _layout.jsx */}
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
      >
        {renderCalculator()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 100,
  },
  placeholder: {
    margin: 16,
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  placeholderTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default CalculatorsContainer;
