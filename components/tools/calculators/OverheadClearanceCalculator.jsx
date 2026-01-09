import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CheckCircle, Info, Zap, MapPin } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';

// NEC Table 225.18 & 225.19 - Overhead Clearance Requirements
const conductorTypes = [
  { 
    value: 'insulated_0_600', 
    label: 'Insulated Conductors (0-600V)',
    description: 'Communication, TV, CATV, or insulated conductors rated 0-600V'
  },
  { 
    value: 'open_0_600', 
    label: 'Open Conductors (0-600V)',
    description: 'Open conductors rated 0-600V'
  },
  { 
    value: 'over_600', 
    label: 'Conductors Over 600V',
    description: 'Conductors rated over 600V up to 22kV'
  }
];

const clearanceLocations = [
  { value: 'above_roof', label: 'Above Roofs' },
  { value: 'driveways_residential', label: 'Driveways & Parking (Residential)' },
  { value: 'streets_alleys', label: 'Streets, Alleys, Roads, Parking (Commercial)' },
  { value: 'other_spaces', label: 'Other Spaces & Ways (Accessible to Pedestrians)' },
  { value: 'over_water', label: 'Over Water (Accessible to Boats)' }
];

const roofTypes = [
  { value: 'standard', label: 'Standard Roof (Slope > 4/12)' },
  { value: 'flat', label: 'Flat Roof (Slope ≤ 4/12)' },
  { value: 'through_only', label: 'Conductors Pass Through Only (No Termination)' }
];

// Clearance requirements in feet based on NEC Table 225.18 and 225.19
const getClearanceRequirement = (conductorType, location, roofType = null) => {
  const clearanceTable = {
    'insulated_0_600': {
      'above_roof': {
        'standard': 3,
        'flat': 3,
        'through_only': 18 / 12 // 18 inches converted to feet
      },
      'driveways_residential': 10,
      'streets_alleys': 15.5,
      'other_spaces': 10,
      'over_water': 10
    },
    'open_0_600': {
      'above_roof': {
        'standard': 3,
        'flat': 3,
        'through_only': 18 / 12 // 18 inches converted to feet
      },
      'driveways_residential': 12,
      'streets_alleys': 15.5,
      'other_spaces': 10,
      'over_water': 10
    },
    'over_600': {
      'above_roof': {
        'standard': 3,
        'flat': 3,
        'through_only': 18 / 12 // 18 inches converted to feet
      },
      'driveways_residential': 15.5,
      'streets_alleys': 18,
      'other_spaces': 15.5,
      'over_water': 17
    }
  };

  if (location === 'above_roof' && roofType) {
    return clearanceTable[conductorType]?.[location]?.[roofType] ?? null;
  }
  
  return clearanceTable[conductorType]?.[location] ?? null;
};

const necReferences = {
  mainArticle: 'NEC Article 225 - Outside Branch Circuits and Feeders',
  clearanceTable: 'NEC Table 225.18 - Clearance from Ground and Buildings',
  roofClearance: 'NEC 225.19 - Clearances from Buildings for Conductors',
};

const OverheadClearanceCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const [conductorType, setConductorType] = useState('insulated_0_600');
  const [location, setLocation] = useState('above_roof');
  const [roofType, setRoofType] = useState('standard');

  const requiredClearance = getClearanceRequirement(
    conductorType, 
    location, 
    location === 'above_roof' ? roofType : null
  );
  
  const selectedConductor = conductorTypes.find(t => t.value === conductorType);
  const selectedLocation = clearanceLocations.find(t => t.value === location);
  const selectedRoofType = roofTypes.find(t => t.value === roofType);

  const colors = isDarkMode ? 
    { text: '#f9fafb', subtext: '#9ca3af', border: '#374151' } : 
    { text: '#111827', subtext: '#6b7280', border: '#e5e7eb' };

  useImperativeHandle(ref, () => ({}));

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Conductor Information */}
      <Section 
        title="Conductor Information" 
        icon={Zap} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <InputGroup 
          label="Conductor Type" 
          helpText={selectedConductor?.description}
          isDarkMode={isDarkMode}
        >
          <Select
            value={conductorType}
            onValueChange={setConductorType}
            options={conductorTypes}
            isDarkMode={isDarkMode}
          />
        </InputGroup>
      </Section>

      {/* Clearance Location */}
      <Section 
        title="Clearance Location" 
        icon={MapPin} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        <InputGroup label="Location Type" isDarkMode={isDarkMode}>
          <Select
            value={location}
            onValueChange={setLocation}
            options={clearanceLocations}
            isDarkMode={isDarkMode}
          />
        </InputGroup>

        {location === 'above_roof' && (
          <InputGroup label="Roof Type" isDarkMode={isDarkMode}>
            <Select
              value={roofType}
              onValueChange={setRoofType}
              options={roofTypes}
              isDarkMode={isDarkMode}
            />
          </InputGroup>
        )}
      </Section>

      {/* Results */}
      {requiredClearance !== null ? (
        <Section 
          title="Clearance Requirements" 
          icon={CheckCircle} 
          color="#10b981" 
          isDarkMode={isDarkMode}
        >
          <ResultCard
            label="Required Clearance"
            value={requiredClearance.toFixed(1)}
            unit="feet (NEC Minimum)"
            color="#3b82f6"
            isDarkMode={isDarkMode}
          />

          <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
            <Text style={[styles.configText, { color: colors.text }]}>
              <Text style={styles.configLabel}>Conductor: </Text>
              {selectedConductor?.label}
            </Text>
            <Text style={[styles.configText, { color: colors.text }]}>
              <Text style={styles.configLabel}>Location: </Text>
              {selectedLocation?.label}
            </Text>
            {location === 'above_roof' && (
              <Text style={[styles.configText, { color: colors.text }]}>
                <Text style={styles.configLabel}>Roof Type: </Text>
                {selectedRoofType?.label}
              </Text>
            )}
          </View>
        </Section>
      ) : (
        <Section isDarkMode={isDarkMode}>
          <InfoBox type="error" icon={Info} isDarkMode={isDarkMode}>
            <Text>
              Unable to determine clearance for this configuration. Please verify NEC requirements.
            </Text>
          </InfoBox>
        </Section>
      )}

      {/* NEC References */}
      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="NEC References">
        <Text>
          • {necReferences.mainArticle}{'\n'}
          • {necReferences.clearanceTable}
          {location === 'above_roof' && `\n• ${necReferences.roofClearance}`}
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  configSummary: {
    borderRadius: 8,
    padding: 10,
    marginTop: 10
  },
  configText: {
    fontSize: 13,
    marginBottom: 2
  },
  configLabel: {
    fontWeight: '600'
  }
});

export default OverheadClearanceCalculator;